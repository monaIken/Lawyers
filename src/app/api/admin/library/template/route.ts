import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// POST /api/admin/library/template - Create template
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
    const { titleAr, title, descriptionAr, description, contentAr, content, category } = body

    const template = await db.legalTemplate.create({
      data: { titleAr, title, descriptionAr, description, contentAr, content, category }
    })

    return NextResponse.json({ message: 'تم إضافة النموذج', template }, { status: 201 })
  } catch (error) {
    console.error('Create template error:', error)
    return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 })
  }
}
