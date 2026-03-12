import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// POST /api/admin/library/guide - Create guide
export async function POST(request: NextRequest) {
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

    const body = await request.json()
    const { titleAr, title, contentAr, content, category } = body

    const guide = await db.legalGuide.create({
      data: { titleAr, title, contentAr, content, category }
    })

    return NextResponse.json({ message: 'تم إضافة الشرح', guide }, { status: 201 })
  } catch (error) {
    console.error('Create guide error:', error)
    return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 })
  }
}
