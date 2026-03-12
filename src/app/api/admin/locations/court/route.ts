import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// POST /api/admin/locations/court - Create court
export async function POST(request: NextRequest) {
  try {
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
    const { nameAr, nameEn, cityId, courtType } = body

    const court = await db.court.create({
      data: { nameAr, nameEn, cityId, courtType }
    })

    return NextResponse.json({ message: 'تم إضافة المحكمة', court }, { status: 201 })
  } catch (error) {
    console.error('Create court error:', error)
    return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 })
  }
}
