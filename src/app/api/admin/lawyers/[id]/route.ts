import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// PATCH /api/admin/lawyers/[id] - Approve or reject lawyer
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: lawyerId } = await params
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    if (!userId) {
      return NextResponse.json(
        { error: 'يجب تسجيل الدخول' },
        { status: 401 }
      )
    }

    // Check if user is admin
    const user = await db.user.findUnique({
      where: { id: userId }
    })

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'غير مصرح لك بهذا الإجراء' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { action, rejectionReason, suspendReason } = body // 'approve', 'reject', 'suspend', 'activate'

    if (!['approve', 'reject', 'suspend', 'activate'].includes(action)) {
      return NextResponse.json(
        { error: 'Action must be "approve", "reject", "suspend", or "activate"' },
        { status: 400 }
      )
    }

    // Get lawyer
    const lawyer = await db.lawyer.findUnique({
      where: { id: lawyerId }
    })

    if (!lawyer) {
      return NextResponse.json(
        { error: 'المحامي غير موجود' },
        { status: 404 }
      )
    }

    if (action === 'approve' || action === 'activate') {
      await db.lawyer.update({
        where: { id: lawyerId },
        data: {
          verificationStatus: 'approved',
          isVerified: true,
          isSuspended: false,
          suspensionReason: null,
        }
      })

      return NextResponse.json({
        message: action === 'approve' ? 'تم اعتماد المحامي بنجاح' : 'تم تفعيل المحامي بنجاح'
      })
    } else if (action === 'reject') {
      await db.lawyer.update({
        where: { id: lawyerId },
        data: {
          verificationStatus: 'rejected',
          isVerified: false,
          rejectionReason: rejectionReason || null,
        }
      })

      return NextResponse.json({
        message: 'تم رفض طلب المحامي'
      })
    } else if (action === 'suspend') {
      await db.lawyer.update({
        where: { id: lawyerId },
        data: {
          isSuspended: true,
          suspensionReason: suspendReason || rejectionReason || null,
        }
      })

      return NextResponse.json({
        message: 'تم إيقاف المحامي بنجاح'
      })
    }

  } catch (error) {
    console.error('Update lawyer verification error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تحديث حالة المحامي' },
      { status: 500 }
    )
  }
}
