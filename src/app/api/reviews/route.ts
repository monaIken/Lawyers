import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// POST /api/reviews - Submit a review
export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    if (!userId) {
      return NextResponse.json(
        { error: 'يجب تسجيل الدخول' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const {
      taskId,
      lawyerId,
      rating,
      complianceRating,
      speedRating,
      accuracyRating,
      comment,
    } = body

    // Validate required fields
    if (!taskId || !lawyerId || !rating) {
      return NextResponse.json(
        { error: 'جميع الحقول المطلوبة يجب ملؤها' },
        { status: 400 }
      )
    }

    // Validate rating range
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'التقييم يجب أن يكون بين 1 و 5' },
        { status: 400 }
      )
    }

    // Check if task exists and is completed
    const task = await db.task.findUnique({
      where: { id: taskId }
    })

    if (!task) {
      return NextResponse.json(
        { error: 'المهمة غير موجودة' },
        { status: 404 }
      )
    }

    if (task.status !== 'completed') {
      return NextResponse.json(
        { error: 'يمكن تقييم المهام المكتملة فقط' },
        { status: 400 }
      )
    }

    if (task.ownerId !== userId) {
      return NextResponse.json(
        { error: 'يمكن فقط لصاحب المهمة تقييمها' },
        { status: 403 }
      )
    }

    // Check if review already exists
    const existingReview = await db.review.findFirst({
      where: {
        taskId,
        reviewerId: userId
      }
    })

    if (existingReview) {
      return NextResponse.json(
        { error: 'لقد قمت بتقييم هذه المهمة بالفعل' },
        { status: 400 }
      )
    }

    // Create review
    const review = await db.review.create({
      data: {
        taskId,
        reviewerId: userId,
        lawyerId,
        rating,
        complianceRating: complianceRating || rating,
        speedRating: speedRating || rating,
        accuracyRating: accuracyRating || rating,
        comment: comment || null,
      }
    })

    // Update lawyer stats
    const lawyerReviews = await db.review.findMany({
      where: { lawyerId }
    })

    const totalReviews = lawyerReviews.length
    const averageRating = lawyerReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews

    await db.lawyer.update({
      where: { id: lawyerId },
      data: {
        totalReviews,
        averageRating,
      }
    })

    return NextResponse.json({
      message: 'تم إرسال التقييم بنجاح',
      review
    }, { status: 201 })

  } catch (error) {
    console.error('Create review error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إرسال التقييم' },
      { status: 500 }
    )
  }
}
