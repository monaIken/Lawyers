import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/library - Get legal templates and guides
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get('type') // 'templates' or 'guides'
    const category = searchParams.get('category')

    if (type === 'templates') {
      const where: any = { isPublic: true }
      if (category) {
        where.category = category
      }

      const templates = await db.legalTemplate.findMany({
        where,
        orderBy: {
          downloads: 'desc'
        }
      })

      return NextResponse.json({ templates })
    }

    if (type === 'guides') {
      const where: any = { isPublished: true }
      if (category) {
        where.category = category
      }

      const guides = await db.legalGuide.findMany({
        where,
        orderBy: {
          views: 'desc'
        }
      })

      return NextResponse.json({ guides })
    }

    // Get all
    const [templates, guides] = await Promise.all([
      db.legalTemplate.findMany({
        where: { isPublic: true },
        orderBy: { downloads: 'desc' }
      }),
      db.legalGuide.findMany({
        where: { isPublished: true },
        orderBy: { views: 'desc' }
      })
    ])

    return NextResponse.json({ templates, guides })

  } catch (error) {
    console.error('Get library error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب المحتوى' },
      { status: 500 }
    )
  }
}
