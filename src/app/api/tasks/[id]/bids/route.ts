import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// POST /api/tasks/[id]/bids - Submit a bid
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: taskId } = await params
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    if (!userId) {
      return NextResponse.json(
        { error: 'يجب تسجيل الدخول لتقديم عرض' },
        { status: 401 }
      )
    }

    // Get user's lawyer profile
    const lawyer = await db.lawyer.findUnique({
      where: { userId }
    })

    if (!lawyer) {
      return NextResponse.json(
        { error: 'يجب أن تكون محامياً لتقديم عرض' },
        { status: 403 }
      )
    }

    if (!lawyer.isVerified) {
      return NextResponse.json(
        { error: 'يجب أن يكون حسابك موثقاً لتقديم عروض' },
        { status: 403 }
      )
    }

    // Check if task exists
    const task = await db.task.findUnique({
      where: { id: taskId }
    })

    if (!task) {
      return NextResponse.json(
        { error: 'المهمة غير موجودة' },
        { status: 404 }
      )
    }

    if (task.status !== 'open') {
      return NextResponse.json(
        { error: 'هذه المهمة لم تعد مفتوحة للعروض' },
        { status: 400 }
      )
    }

    // Check if user already bid on this task
    const existingBid = await db.bid.findFirst({
      where: {
        taskId: taskId,
        lawyerId: lawyer.id
      }
    })

    if (existingBid) {
      return NextResponse.json(
        { error: 'لقد قدمت عرضاً بالفعل على هذه المهمة' },
        { status: 400 }
      )
    }

    // Don't allow bidding on own task
    if (task.ownerId === userId) {
      return NextResponse.json(
        { error: 'لا يمكن تقديم عرض على مهمتك الخاصة' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { price, notes, deliveryTime } = body

    // Validate required fields
    if (!price || price <= 0) {
      return NextResponse.json(
        { error: 'السعر مطلوب ويجب أن يكون أكبر من صفر' },
        { status: 400 }
      )
    }

    // Create bid
    const bid = await db.bid.create({
      data: {
        taskId: taskId,
        lawyerId: lawyer.id,
        price: parseFloat(price),
        notes: notes || null,
        deliveryTime: deliveryTime || null,
      },
      include: {
        lawyer: {
          include: {
            user: true
          }
        }
      }
    })

    // Notify task owner about the new bid
    try {
      await db.notification.create({
        data: {
          userId: task.ownerId,
          title: 'New Bid on Your Task',
          titleAr: 'عرض جديد على مهمتك',
          message: `${lawyer.user.name} submitted a bid of ${price} EGP on your task`,
          messageAr: `قام ${lawyer.user.name} بتقديم عرض بقيمة ${price} ج.م على مهمتك`,
          type: 'bid',
          actionUrl: `/tasks/${taskId}`,
        }
      })
    } catch (notifyError) {
      console.error('Notification error:', notifyError)
    }

    return NextResponse.json({
      message: 'تم إرسال العرض بنجاح',
      bid
    }, { status: 201 })

  } catch (error) {
    console.error('Create bid error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إرسال العرض' },
      { status: 500 }
    )
  }
}
