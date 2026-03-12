import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// GET /api/admin/tasks - Get all tasks with optional status filter
export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    // Check for adminId cookie (set by admin-login) or userId (for backwards compatibility)
    const adminId = cookieStore.get('adminId')?.value || cookieStore.get('userId')?.value

    if (!adminId) {
      return NextResponse.json(
        { error: 'يجب تسجيل الدخول' },
        { status: 401 }
      )
    }

    // Check if user is admin
    const user = await db.user.findUnique({
      where: { id: adminId }
    })

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'غير مصرح لك بهذا الإجراء' },
        { status: 403 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')

    // Build where clause - get all if no status filter
    let whereClause = {}
    
    // Only filter by status if explicitly provided and valid
    if (status && status !== 'all' && status !== '' && status !== 'null') {
      whereClause = {
        status: status
      }
    }

    console.log('Fetching tasks with status filter:', status, 'whereClause:', whereClause)

    const tasks = await db.task.findMany({
      where: whereClause,
      include: {
        owner: true,
        city: {
          include: {
            governorate: true
          }
        },
        court: true,
        assignedLawyer: {
          include: {
            user: true
          }
        },
        _count: {
          select: { bids: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    console.log('Found tasks:', tasks.length)

    return NextResponse.json({ tasks })

  } catch (error) {
    console.error('Get tasks error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب المهام' },
      { status: 500 }
    )
  }
}

