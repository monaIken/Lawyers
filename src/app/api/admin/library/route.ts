import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// GET /api/admin/library/all - Get all library content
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

    const [templates, guides] = await Promise.all([
      db.legalTemplate.findMany({ orderBy: { createdAt: 'desc' } }),
      db.legalGuide.findMany({ orderBy: { createdAt: 'desc' } })
    ])

    return NextResponse.json({ templates, guides })
  } catch (error) {
    console.error('Get library error:', error)
    return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 })
  }
}
