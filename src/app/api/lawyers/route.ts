import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/lawyers - List lawyers with filters
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const cityId = searchParams.get('cityId')
    const courtId = searchParams.get('courtId')
    const verified = searchParams.get('verified')
    const search = searchParams.get('search')

    // Build where clause
    const where: any = {
      isActive: true,
      isSuspended: false,
    }

    if (verified === 'true') {
      where.isVerified = true
    }

    if (search) {
      where.user = {
        OR: [
          { name: { contains: search } },
          { email: { contains: search } },
        ]
      }
    }

    // Fetch lawyers
    const lawyers = await db.lawyer.findMany({
      where,
      include: {
        user: true,
      },
      orderBy: {
        averageRating: 'desc'
      },
      take: 50
    })

    // Filter by cities and courts (stored as JSON)
    let filteredLawyers = lawyers
    if (cityId) {
      filteredLawyers = filteredLawyers.filter(lawyer => {
        const cities = JSON.parse(lawyer.availableCities || '[]')
        return cities.includes(cityId)
      })
    }

    if (courtId) {
      filteredLawyers = filteredLawyers.filter(lawyer => {
        const courts = JSON.parse(lawyer.availableCourts || '[]')
        return courts.includes(courtId)
      })
    }

    return NextResponse.json({ lawyers: filteredLawyers })

  } catch (error) {
    console.error('Get lawyers error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب بيانات المحامين' },
      { status: 500 }
    )
  }
}
