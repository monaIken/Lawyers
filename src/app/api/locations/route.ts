import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/locations - Get governorates, cities, and courts
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get('type') // 'governorates', 'cities', 'courts'
    const governorateId = searchParams.get('governorateId')
    const cityId = searchParams.get('cityId')

    if (type === 'governorates') {
      const governorates = await db.governorate.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' }
      })
      return NextResponse.json({ governorates })
    }

    if (type === 'cities') {
      if (!governorateId) {
        return NextResponse.json(
          { error: 'governorateId مطلوب' },
          { status: 400 }
        )
      }
      const cities = await db.city.findMany({
        where: { 
          governorateId,
          isActive: true 
        },
        orderBy: { order: 'asc' }
      })
      return NextResponse.json({ cities })
    }

    if (type === 'courts') {
      if (!cityId) {
        return NextResponse.json(
          { error: 'cityId مطلوب' },
          { status: 400 }
        )
      }
      const courts = await db.court.findMany({
        where: { 
          cityId,
          isActive: true 
        }
      })
      return NextResponse.json({ courts })
    }

    // If no type specified, return all
    const [governorates, cities, courts] = await Promise.all([
      db.governorate.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' }
      }),
      db.city.findMany({
        where: { isActive: true },
        include: { governorate: true },
        orderBy: { order: 'asc' }
      }),
      db.court.findMany({
        where: { isActive: true },
        include: { city: true }
      })
    ])

    return NextResponse.json({
      governorates,
      cities,
      courts
    })

  } catch (error) {
    console.error('Get locations error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب البيانات' },
      { status: 500 }
    )
  }
}
