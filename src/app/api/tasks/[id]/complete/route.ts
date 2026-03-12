import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// POST /api/tasks/[id]/complete - Confirm task completion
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
        assignedLawyer: true
      }
    })

    if (!task) {
      return NextResponse.json(
        { error: 'المهمة غير موجودة' },
        { status: 404 }
      )
    }

    // Check if user is task owner
    if (task.ownerId !== userId) {
      return NextResponse.json(
        { error: 'غير مصرح لك بهذا الإجراء' },
        { status: 403 }
      )
    }

    if (task.status !== 'delivered') {
      return NextResponse.json(
        { error: 'يمكن فقط تأكيد استلام المهام المسلّمة' },
        { status: 400 }
      )
    }

    // Update task as completed
    const updatedTask = await db.task.update({
      where: { id },
      data: {
        status: 'completed',
        completedAt: new Date(),
      },
      include: {
        owner: true,
        assignedLawyer: true
      }
    })

    // Update lawyer stats
    if (task.assignedLawyerId) {
      await db.lawyer.update({
        where: { id: task.assignedLawyerId },
        data: {
          tasksCompleted: {
            increment: 1
          },
          tasksInProgress: {
            decrement: 1
          }
        }
      })
    }

    // Add system message
    await db.taskChat.create({
      data: {
        taskId: id,
        lawyerId: task.assignedLawyerId,
        content: 'تم تأكيد استلام المهمة واكتمالها',
        isSystem: true,
      }
    })

    return NextResponse.json({
      message: 'تم تأكيد اكتمال المهمة بنجاح',
      task: updatedTask
    })

  } catch (error) {
    console.error('Complete task error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تأكيد اكتمال المهمة' },
      { status: 500 }
    )
  }
}
