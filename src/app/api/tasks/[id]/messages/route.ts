import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// GET /api/tasks/[id]/messages - Get task messages
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const messages = await db.taskChat.findMany({
      where: { taskId: id },
      include: {
        lawyer: {
          include: {
            user: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    })

    return NextResponse.json({ messages })

  } catch (error) {
    console.error('Get messages error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب الرسائل' },
      { status: 500 }
    )
  }
}

// POST /api/tasks/[id]/messages - Send a message
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    if (!userId) {
      return NextResponse.json(
        { error: 'يجب تسجيل الدخول' },
        { status: 401 }
      )
    }

    // Get task
    const task = await db.task.findUnique({
      where: { id },
      include: {
        owner: true,
        assignedLawyer: true
      }
    })

    if (!task) {
      return NextResponse.json(
        { error: 'المهمة غير موجودة' },
        { status: 404 }
      )
    }

    // Check if user is authorized (task owner or assigned lawyer)
    const isOwner = task.ownerId === userId
    const isAssignedLawyer = task.assignedLawyer?.userId === userId

    if (!isOwner && !isAssignedLawyer && task.status !== 'open') {
      return NextResponse.json(
        { error: 'غير مصرح لك بإرسال رسائل' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { content, attachment, attachmentType } = body

    if (!content && !attachment) {
      return NextResponse.json(
        { error: 'المحتوى أو المرفق مطلوب' },
        { status: 400 }
      )
    }

    // Get lawyer if user is a lawyer
    let lawyerId: string | null = null
    if (isAssignedLawyer && task.assignedLawyer) {
      lawyerId = task.assignedLawyer.id
    }

    // Create message
    const message = await db.taskChat.create({
      data: {
        taskId: id,
        lawyerId,
        content: content || '',
        attachment: attachment || null,
        attachmentType: attachmentType || null,
      },
      include: {
        lawyer: {
          include: {
            user: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'تم إرسال الرسالة بنجاح',
      chatMessage: message
    }, { status: 201 })

  } catch (error) {
    console.error('Send message error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إرسال الرسالة' },
      { status: 500 }
    )
  }
}
