import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// POST /api/tasks/[id]/deliver - Mark task as delivered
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

    const body = await request.json()
    const { deliveryProof } = body

    if (!deliveryProof) {
      return NextResponse.json(
        { error: 'إثبات التسليم مطلوب' },
        { status: 400 }
      )
    }

    // Get task
    const task = await db.task.findUnique({
      where: { id }
    })

    if (!task) {
      return NextResponse.json(
        { error: 'المهمة غير موجودة' },
        { status: 404 }
      )
    }

    if (task.status !== 'in_progress') {
      return NextResponse.json(
        { error: 'يمكن فقط تسليم المهام قيد التنفيذ' },
        { status: 400 }
      )
    }

    // Get user's lawyer profile
    const lawyer = await db.lawyer.findUnique({
      where: { userId }
    })

    if (!lawyer || task.assignedLawyerId !== lawyer.id) {
      return NextResponse.json(
        { error: 'غير مصرح لك بهذا الإجراء' },
        { status: 403 }
      )
    }

    // Update task as delivered
    const updatedTask = await db.task.update({
      where: { id },
      data: {
        status: 'delivered',
        deliveryProof,
        deliveredAt: new Date(),
      },
      include: {
        owner: true,
        assignedLawyer: true
      }
    })

    // Add system message
    await db.taskChat.create({
      data: {
        taskId: id,
        lawyerId: lawyer.id,
        content: 'تم تسليم المهمة بانتظار تأكيد الاستلام',
        isSystem: true,
      }
    })

    // Notify task owner about the delivery
    try {
      await db.notification.create({
        data: {
          userId: task.ownerId,
          title: 'Task Delivered',
          titleAr: 'تم تسليم المهمة',
          message: `The lawyer has delivered the work for task "${task.title}". Please review and confirm receipt.`,
          messageAr: `قام المحامي بتسليم العمل للمهمة "${task.title}". يرجى المراجعة وتأكيد الاستلام.`,
          type: 'task',
          actionUrl: `/tasks/${id}`,
        }
      })
    } catch (notifyError) {
      console.error('Notification error:', notifyError)
    }

    return NextResponse.json({
      message: 'تم تسليم المهمة بنجاح',
      task: updatedTask
    })

  } catch (error) {
    console.error('Deliver task error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تسليم المهمة' },
      { status: 500 }
    )
  }
}
