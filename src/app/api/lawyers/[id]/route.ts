import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/lawyers/[id] - Get lawyer profile
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const lawyer = await db.lawyer.findUnique({
      where: { id },
      include: {
        user: true,
        services: {
          where: { isActive: true }
        },
        reviews: {
          where: { isPublic: true },
          include: {
            reviewer: true,
            task: true
          },
          orderBy: {
            createdAt: 'desc'
          },
          take: 10
        },
        badges: {
          include: {
            badge: true
          }
        }
      }
    })

    if (!lawyer) {
      return NextResponse.json(
        { error: 'المحامي غير موجود' },
        { status: 404 }
      )
    }

    return NextResponse.json({ lawyer })

  } catch (error) {
    console.error('Get lawyer error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب بيانات المحامي' },
      { status: 500 }
    )
  }
}
