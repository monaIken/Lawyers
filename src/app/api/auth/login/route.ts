import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyPassword } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    // Validate required fields
    if (!email || !password) {
      return NextResponse.json(
        { error: 'البريد الإلكتروني وكلمة المرور مطلوبان' },
        { status: 400 }
      )
    }

    // Find user with lawyer data
    const user = await db.user.findUnique({
      where: { email },
      include: {
        lawyer: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' },
        { status: 401 }
      )
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password)

    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' },
        { status: 401 }
      )
    }

    // Admin users can always login
    if (user.role === 'admin') {
      const cookieStore = await cookies()
      cookieStore.set('userId', user.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 days
        path: '/',
      })

      return NextResponse.json({
        message: 'تم تسجيل الدخول بنجاح',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          lawyer: user.lawyer
        }
      })
    }

    // Check lawyer verification status
    if (user.role === 'lawyer' && user.lawyer) {
      // Check if suspended
      if (user.lawyer.isSuspended) {
        return NextResponse.json(
          { error: 'Your account is suspended. Please contact admin' },
          { status: 403 }
        )
      }

      // Check verification status - block pending lawyers
      if (user.lawyer.verificationStatus === 'pending') {
        return NextResponse.json(
          { error: 'حسابك في انتظار توثيق الإدارة. يرجى الانتظار حتى يتم مراجعة طلبك من قبل المسؤول' },
          { status: 403 }
        )
      }

      if (user.lawyer.verificationStatus === 'rejected') {
        return NextResponse.json(
          { error: 'Your account has been rejected. Please contact admin for more information' },
          { status: 403 }
        )
      }

      // Allow login only for approved lawyers
      // Set session cookie
      const cookieStore = await cookies()
      cookieStore.set('userId', user.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 days
        path: '/',
      })

      // Update lawyer last active time
      await db.lawyer.update({
        where: { userId: user.id },
        data: { lastActiveAt: new Date() }
      })

      return NextResponse.json({
        message: 'تم تسجيل الدخول بنجاح',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          lawyer: user.lawyer
        }
      })
    }

    // Set session cookie for regular users
    const cookieStore = await cookies()
    cookieStore.set('userId', user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    })

    return NextResponse.json({
      message: 'تم تسجيل الدخول بنجاح',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        lawyer: user.lawyer
      }
    })

  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تسجيل الدخول' },
      { status: 500 }
    )
  }
}

