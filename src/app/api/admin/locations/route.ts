import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// GET /api/admin/locations - Get all locations
export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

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

    const [governorates, cities, courts] = await Promise.all([
      db.governorate.findMany({
        orderBy: { order: 'asc' }
      }),
      db.city.findMany({
        include: { governorate: true },
        orderBy: { order: 'asc' }
      }),
      db.court.findMany({
        include: { city: { include: { governorate: true } } },
      })
    ])

    return NextResponse.json({ governorates, cities, courts })

  } catch (error) {
    console.error('Get locations error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب البيانات' },
      { status: 500 }
    )
  }
}
