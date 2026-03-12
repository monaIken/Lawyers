import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// PATCH /api/admin/locations/court/[id] - Update court
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    if (!userId) {
      return NextResponse.json({ error: 'يجب تسجيل الدخول' }, { status: 401 })
    }

    const user = await db.user.findUnique({ where: { id: userId } })
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'غير مصرح لك' }, { status: 403 })
    }

    const body = await request.json()
    
    const court = await db.court.update({
      where: { id },
      data: body
    })

    return NextResponse.json({ message: 'تم التحديث', court })
  } catch (error) {
    console.error('Update court error:', error)
    return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 })
  }
}

// DELETE /api/admin/locations/court/[id] - Delete court
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    if (!userId) {
      return NextResponse.json({ error: 'يجب تسجيل الدخول' }, { status: 401 })
    }

    const user = await db.user.findUnique({ where: { id: userId } })
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'غير مصرح لك' }, { status: 403 })
    }

    await db.court.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'تم الحذف' })
  } catch (error) {
    console.error('Delete court error:', error)
    return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 })
  }
}
