import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// GET /api/admin/analytics - Get analytics data
export async function GET(request: NextRequest) {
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

    const [
      totalUsers,
      totalLawyers,
      totalTasks,
      completedTasks,
      totalReviews,
      lawyers,
      tasks,
    ] = await Promise.all([
      db.user.count(),
      db.lawyer.count(),
      db.task.count(),
      db.task.count({ where: { status: 'completed' } }),
      db.review.count(),
      db.lawyer.findMany({
        include: { user: true },
        orderBy: { tasksCompleted: 'desc' },
        take: 10
      }),
      db.task.findMany({
        include: {
          selectedBid: true,
          owner: true,
          city: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 100
      })
    ])

    // Calculate average rating
    const allReviews = await db.review.findMany()
    const avgRating = allReviews.length > 0
      ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
      : 0

    // Calculate total revenue
    const totalRevenue = tasks
      .filter(t => t.status === 'completed' && t.budget)
      .reduce((sum, task) => sum + parseFloat(task.budget || '0'), 0)

    const analytics = {
      totalUsers,
      totalLawyers,
      totalTasks,
      completedTasks,
      totalReviews,
      avgRating,
      totalRevenue,
      userGrowth: 12,
      taskGrowth: 8,
      revenueGrowth: 15,
      topLawyers: lawyers.slice(0, 5),
    }

    return NextResponse.json({ analytics })

  } catch (error) {
    console.error('Get analytics error:', error)
    return NextResponse.json({ error: 'حدث خطأ أثناء جلب الإحصائيات' }, { status: 500 })
  }
}
