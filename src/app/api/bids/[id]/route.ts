import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// PATCH /api/bids/[id] - Accept or reject a bid
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: bidId } = await params
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    if (!userId) {
      return NextResponse.json(
        { error: 'يجب تسجيل الدخول' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { action } = body // 'accept' or 'reject'

    if (action !== 'accept' && action !== 'reject') {
      return NextResponse.json(
        { error: 'Action must be "accept" or "reject"' },
        { status: 400 }
      )
    }

    // Get bid with task and lawyer
    const bid = await db.bid.findUnique({
      where: { id: bidId },
      include: {
        task: true,
        lawyer: true
      }
    })

    if (!bid) {
      return NextResponse.json(
        { error: 'العرض غير موجود' },
        { status: 404 }
      )
    }

    // Check if user is task owner
    if (bid.task.ownerId !== userId) {
      return NextResponse.json(
        { error: 'غير مصرح لك بهذا الإجراء' },
        { status: 403 }
      )
    }

    if (bid.task.status !== 'open') {
      return NextResponse.json(
        { error: 'هذه المهمة لم تعد مفتوحة' },
        { status: 400 }
      )
    }

    if (action === 'accept') {
      // Update bid status to accepted
      await db.bid.updateMany({
        where: { taskId: bid.taskId },
        data: { status: 'rejected' }
      })

      await db.bid.update({
        where: { id: bidId },
        data: { status: 'accepted' }
      })

      // Update task
      await db.task.update({
        where: { id: bid.taskId },
        data: {
          status: 'in_progress',
          selectedBidId: bidId,
          assignedLawyerId: bid.lawyerId
        }
      })

      return NextResponse.json({
        message: 'تم قبول العرض وبدء المهمة',
        bid
      })
    } else {
      // Reject bid
      await db.bid.update({
        where: { id: bidId },
        data: { status: 'rejected' }
      })

      return NextResponse.json({
        message: 'تم رفض العرض',
        bid
      })
    }

  } catch (error) {
    console.error('Update bid error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تحديث العرض' },
      { status: 500 }
    )
  }
}
