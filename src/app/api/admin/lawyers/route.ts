import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// GET /api/admin/lawyers - Get all lawyer verifications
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
        verificationStatus: status
      }
    }

    console.log('Fetching lawyers with status filter:', status, 'whereClause:', whereClause)

    const lawyers = await db.lawyer.findMany({
      where: whereClause,
      include: {
        user: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    console.log('Found lawyers:', lawyers.length)

    return NextResponse.json({ lawyers })

  } catch (error) {
    console.error('Get lawyers error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب بيانات المحامين' },
      { status: 500 }
    )
  }
}

