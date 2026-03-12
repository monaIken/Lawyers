import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      email,
      password,
      name,
      phone,
      syndicateCardNumber,
      professionalTitle,
      specialization,
      whatsappNumber,
    } = body

    // Validate required fields
    if (!email || !password || !name || !syndicateCardNumber || !whatsappNumber) {
      return NextResponse.json(
        { error: 'جميع الحقول المطلوبة يجب ملؤها' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'البريد الإلكتروني مسجل مسبقاً' },
        { status: 400 }
      )
    }

    // Check if syndicate card number already exists
    const existingLawyer = await db.lawyer.findUnique({
      where: { syndicateCardNumber }
    })

    if (existingLawyer) {
      return NextResponse.json(
        { error: 'رقم القيد مسجل مسبقاً' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create user and lawyer in a transaction
    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
        role: 'lawyer',
        lawyer: {
          create: {
            syndicateCardNumber,
            professionalTitle,
            specialization,
            whatsappNumber,
            verificationStatus: 'pending',
          }
        }
      },
      include: {
        lawyer: true
      }
    })

    return NextResponse.json({
      message: 'تم التسجيل بنجاح! سيتم مراجعة بياناتك و التواصل معك قريباً',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        lawyer: user.lawyer
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Registration error:', error)
    console.error('Error details:', JSON.stringify(error, null, 2))
    return NextResponse.json(
      { error: 'حدث خطأ أثناء التسجيل' },
      { status: 500 }
    )
  }
}
