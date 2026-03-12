import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// GET /api/admin/tasks/all - Get all tasks
export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    // Check for either userId or adminId cookie
    const userId = cookieStore.get('userId')?.value || cookieStore.get('adminId')?.value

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

    const tasks = await db.task.findMany({
      include: {
        owner: true,
        city: true,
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

    return NextResponse.json({ tasks })

  } catch (error) {
    console.error('Get all tasks error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب المهام' },
      { status: 500 }
    )
  }
}
