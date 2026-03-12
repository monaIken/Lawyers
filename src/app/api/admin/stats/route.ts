import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// GET /api/admin/stats - Get dashboard statistics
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

    // Get all stats in parallel
    const [
      totalUsers,
      totalLawyers,
      pendingLawyers,
      verifiedLawyers,
      totalTasks,
      openTasks,
      inProgressTasks,
      completedTasks,
      totalGovernorates,
      totalCities,
      totalCourts,
      totalReviews,
      completedTasksWithBudget,
    ] = await Promise.all([
      db.user.count(),
      db.lawyer.count(),
      db.lawyer.count({ where: { verificationStatus: 'pending' } }),
      db.lawyer.count({ where: { isVerified: true } }),
      db.task.count(),
      db.task.count({ where: { status: 'open' } }),
      db.task.count({ where: { status: 'in_progress' } }),
      db.task.count({ where: { status: 'completed' } }),
      db.governorate.count({ where: { isActive: true } }),
      db.city.count({ where: { isActive: true } }),
      db.court.count({ where: { isActive: true } }),
      db.review.count(),
      db.task.findMany({
        where: { status: 'completed' },
        include: { selectedBid: true }
      })
    ])

    // Calculate average rating
    const allReviews = await db.review.findMany()
    const averageRating = allReviews.length > 0
      ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
      : 0

    // Calculate total revenue from completed tasks
    const totalRevenue = completedTasksWithBudget.reduce((sum, task) => {
      const budget = parseFloat(task.budget || '0')
      if (!isNaN(budget)) {
        return sum + budget
      }
      return sum
    }, 0)

    const stats = {
      totalUsers,
      totalLawyers,
      pendingLawyers,
      verifiedLawyers,
      totalTasks,
      openTasks,
      inProgressTasks,
      completedTasks,
      totalGovernorates,
      totalCities,
      totalCourts,
      totalReviews,
      averageRating,
      totalRevenue,
    }

    return NextResponse.json({ stats })

  } catch (error) {
    console.error('Get stats error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب الإحصائيات' },
      { status: 500 }
    )
  }
}
