import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// PATCH /api/admin/users/[id] - Update user verification status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies()
    // Check for either userId or adminId cookie
    const userId = cookieStore.get('userId')?.value || cookieStore.get('adminId')?.value
    const { id } = await params

    if (!userId) {
      return NextResponse.json(
        { error: 'يجب تسجيل الدخول' },
        { status: 401 }
      )
    }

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
    const { action, verificationStatus } = body

    // Update lawyer verification
    const lawyer = await db.lawyer.findUnique({
      where: { userId: id }
    })

    if (!lawyer) {
      return NextResponse.json(
        { error: 'لم يتم العثور على بيانات المحامي' },
        { status: 404 }
      )
    }

    let updateData: any = {}

    if (action === 'approve') {
      updateData = {
        isVerified: true,
        verificationStatus: 'approved'
      }
    } else if (action === 'reject') {
      updateData = {
        isVerified: false,
        verificationStatus: 'rejected'
      }
    } else if (action === 'pending') {
      updateData = {
        isVerified: false,
        verificationStatus: 'pending'
      }
    }

    const updatedLawyer = await db.lawyer.update({
      where: { userId: id },
      data: updateData
    })

    return NextResponse.json({ 
      message: action === 'approve' ? 'تم توثيق المحامي بنجاح' : 
              action === 'reject' ? 'تم رفض طلب التوثيق' : 'تم تحديث الحالة',
      lawyer: updatedLawyer
    })

  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تحديث المستخدم' },
      { status: 500 }
    )
  }
}
