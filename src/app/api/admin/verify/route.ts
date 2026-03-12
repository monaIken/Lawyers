import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const adminId = cookieStore.get('adminId')?.value

    console.log('Admin verify - Cookie adminId:', adminId)

    if (!adminId) {
      console.log('Admin verify - No adminId cookie found')
      return NextResponse.json(
        { error: 'غير مصرح' },
        { status: 401 }
      )
    }

    const user = await db.user.findUnique({
      where: { id: adminId },
    })

    console.log('Admin verify - User found:', user ? user.email : 'No')

    if (!user || user.role !== 'admin') {
      console.log('Admin verify - User not admin')
      return NextResponse.json(
        { error: 'غير مصرح' },
        { status: 403 }
      )
    }

    console.log('Admin verify - Success:', user.email)

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      }
    })
  } catch (error) {
    console.error('Admin verify error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ' },
      { status: 500 }
    )
  }
}
