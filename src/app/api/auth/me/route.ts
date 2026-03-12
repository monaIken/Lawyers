import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'
import { hashPassword } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    if (!userId) {
      return NextResponse.json(
        { error: 'غير مسجل الدخول' },
        { status: 401 }
      )
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        lawyer: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'المستخدم غير موجود' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role,
        lawyer: user.lawyer
      }
    })

  } catch (error) {
    console.error('Get current user error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب بيانات المستخدم' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    if (!userId) {
      return NextResponse.json(
        { error: 'غير مسجل الدخول' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { name, phone, password, lawyer } = body

    // Update user basic info
    const updateData: { name?: string; phone?: string; password?: string } = {}
    
    if (name) updateData.name = name
    if (phone) updateData.phone = phone
    if (password) {
      updateData.password = await hashPassword(password)
    }

    const user = await db.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        lawyer: true
      }
    })

    // Update lawyer info if provided
    if (user.lawyer && lawyer) {
      const lawyerUpdateData: { 
        bio?: string; 
        professionalTitle?: string; 
        specialization?: string;
        whatsappNumber?: string;
        workingHours?: string;
        profileImage?: string;
      } = {}

      if (lawyer.bio !== undefined) lawyerUpdateData.bio = lawyer.bio
      if (lawyer.professionalTitle !== undefined) lawyerUpdateData.professionalTitle = lawyer.professionalTitle
      if (lawyer.specialization !== undefined) lawyerUpdateData.specialization = lawyer.specialization
      if (lawyer.whatsappNumber !== undefined) lawyerUpdateData.whatsappNumber = lawyer.whatsappNumber
      if (lawyer.workingHours !== undefined) lawyerUpdateData.workingHours = lawyer.workingHours
      if (lawyer.profileImage !== undefined) lawyerUpdateData.profileImage = lawyer.profileImage

      if (Object.keys(lawyerUpdateData).length > 0) {
        await db.lawyer.update({
          where: { userId },
          data: lawyerUpdateData
        })
      }
    }

    // Fetch updated user with lawyer data
    const updatedUser = await db.user.findUnique({
      where: { id: userId },
      include: {
        lawyer: true
      }
    })

    return NextResponse.json({
      message: 'تم تحديث البيانات بنجاح',
      user: {
        id: updatedUser!.id,
        email: updatedUser!.email,
        name: updatedUser!.name,
        phone: updatedUser!.phone,
        role: updatedUser!.role,
        lawyer: updatedUser!.lawyer
      }
    })

  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تحديث البيانات' },
      { status: 500 }
    )
  }
}
