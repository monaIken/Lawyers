import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// GET /api/tasks/my-tasks - Get tasks created by the logged-in user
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

    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    
    const where: any = {
      ownerId: userId,
    }

    if (status) {
      where.status = status
    }

    const tasks = await db.task.findMany({
      where,
      include: {
        city: {
          include: {
            governorate: {
              select: {
                id: true,
                nameAr: true,
              }
            }
          }
        },
        court: {
          select: {
            id: true,
            nameAr: true,
          }
        },
        assignedLawyer: {
          include: {
            user: {
              select: {
                name: true,
              }
            }
          }
        },
        _count: {
          select: {
            bids: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 50
    })

    return NextResponse.json({ tasks })

  } catch (error) {
    console.error('Get my tasks error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب المهام' },
      { status: 500 }
    )
  }
}
