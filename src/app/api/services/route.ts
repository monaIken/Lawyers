import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/services - Get services
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const cityId = searchParams.get('cityId')
    const lawyerId = searchParams.get('lawyerId')

    // Build where clause
    const where: any = {
      isActive: true,
    }

    if (lawyerId) {
      where.lawyerId = lawyerId
    }

    // Fetch services
    const services = await db.service.findMany({
      where,
      include: {
        lawyer: {
          include: {
            user: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 50
    })

    // Filter by cities (stored as JSON)
    let filteredServices = services
    if (cityId) {
      filteredServices = filteredServices.filter(service => {
        const cities = JSON.parse(service.cities || '[]')
        return cities.includes(cityId)
      })
    }

    return NextResponse.json({ services: filteredServices })

  } catch (error) {
    console.error('Get services error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب الخدمات' },
      { status: 500 }
    )
  }
}

// POST /api/services - Create a service
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      lawyerId,
      title,
      description,
      priceFrom,
      priceTo,
      cities,
      courts,
    } = body

    // Validate required fields
    if (!lawyerId || !title || !description) {
      return NextResponse.json(
        { error: 'جميع الحقول المطلوبة يجب ملؤها' },
        { status: 400 }
      )
    }

    // Create service
    const service = await db.service.create({
      data: {
        lawyerId,
        title,
        description,
        priceFrom: priceFrom ? parseFloat(priceFrom) : null,
        priceTo: priceTo ? parseFloat(priceTo) : null,
        cities: JSON.stringify(cities || []),
        courts: JSON.stringify(courts || []),
      },
      include: {
        lawyer: {
          include: {
            user: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'تم إنشاء الخدمة بنجاح',
      service
    }, { status: 201 })

  } catch (error) {
    console.error('Create service error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إنشاء الخدمة' },
      { status: 500 }
    )
  }
}
