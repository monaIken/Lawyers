import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// POST /api/admin/locations/governorate - Create governorate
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
    const { nameAr, nameEn, order = 0 } = body

    const governorate = await db.governorate.create({
      data: { nameAr, nameEn, order }
    })

    return NextResponse.json({ message: 'تم إضافة المحافظة', governorate }, { status: 201 })
  } catch (error) {
    console.error('Create governorate error:', error)
    return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 })
  }
}
