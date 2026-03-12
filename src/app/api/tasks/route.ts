import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// GET /api/tasks - List tasks with filters and pagination
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const cityId = searchParams.get('cityId')
    const courtId = searchParams.get('courtId')
    const taskType = searchParams.get('taskType')
    const isUrgent = searchParams.get('isUrgent')
    const status = searchParams.get('status') || 'open'
    
    // Pagination parameters
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    // Get current user ID from cookies
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value
    
    // Get user's lawyer profile if logged in
    let lawyerId = null
    if (userId) {
      const lawyer = await db.lawyer.findUnique({
        where: { userId },
        select: { id: true }
      })
      lawyerId = lawyer?.id || null
    }

    // Build where clause
    const where: any = {
      status,
    }

    if (cityId) {
      where.cityId = cityId
    }

    if (courtId) {
      where.courtId = courtId
    }

    if (taskType) {
      where.taskType = taskType
    }

    if (isUrgent === 'true') {
      where.isUrgent = true
    }

    // Get total count for pagination
    const totalTasks = await db.task.count({ where })
    const totalPages = Math.ceil(totalTasks / limit)

    // Fetch tasks with related data
    const tasks = await db.task.findMany({
      where,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          }
        },
        city: {
          include: {
            governorate: {
              select: {
                id: true,
                nameAr: true,
              }
            }
          }
        },
        court: {
          select: {
            id: true,
            nameAr: true,
          }
        },
        bids: {
          select: {
            id: true,
            price: true,
            status: true,
            createdAt: true,
            lawyerId: true,
          }
        },
        _count: {
          select: {
            bids: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: limit
    })

    // Add user's bid status to each task if logged in as lawyer
    const tasksWithUserBid = tasks.map(task => {
      const userBid = lawyerId ? task.bids.find(bid => bid.lawyerId === lawyerId) : null
      return {
        ...task,
        userBidStatus: userBid ? userBid.status : null,
        userBidId: userBid ? userBid.id : null
      }
    })

    return NextResponse.json({ 
      tasks: tasksWithUserBid,
      pagination: {
        page,
        limit,
        totalTasks,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    })

  } catch (error) {
    console.error('Get tasks error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب المهام' },
      { status: 500 }
    )
  }
}

// POST /api/tasks - Create a new task
export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    if (!userId) {
      return NextResponse.json(
        { error: 'يجب تسجيل الدخول لإنشاء مهمة' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const {
      title,
      description,
      governorateId,
      cityId,
      courtId,
      taskType,
      deadline,
      isUrgent,
      budget,
      deliveryMethod,
    } = body

    // Validate required fields
    if (!title || !description || !governorateId || !cityId || !courtId || !taskType) {
      return NextResponse.json(
        { error: 'جميع الحقول المطلوبة يجب ملؤها' },
        { status: 400 }
      )
    }

    // Create task
    const task = await db.task.create({
      data: {
        title,
        description,
        governorateId,
        cityId,
        courtId,
        taskType,
        deadline: deadline ? new Date(deadline) : null,
        isUrgent: isUrgent || false,
        budget: budget || null,
        deliveryMethod: deliveryMethod || null,
        ownerId: userId,
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          }
        },
        city: {
          include: {
            governorate: {
              select: {
                id: true,
                nameAr: true,
              }
            }
          }
        },
        court: {
          select: {
            id: true,
            nameAr: true,
          }
        },
      }
    })

    // Get all verified lawyers EXCEPT the task owner to notify them
    const lawyers = await db.lawyer.findMany({
      where: {
        isVerified: true,
        isActive: true,
        isSuspended: false,
        userId: {
          not: userId // Exclude the task owner
        }
      },
      select: {
        userId: true,
      }
    })

    // Create notifications for all verified lawyers
    if (lawyers.length > 0) {
      try {
        const notifications = lawyers.map(lawyer => ({
          userId: lawyer.userId,
          title: 'New Task Available',
          titleAr: 'مهمة جديدة متاحة',
          message: `New task posted: ${title}`,
          messageAr: `تم نشر مهمة جديدة: ${title}`,
          type: 'task',
          actionUrl: `/tasks/${task.id}`,
        }))

        await db.notification.createMany({
          data: notifications
        })
      } catch (notifyError) {
        console.error('Notification error:', notifyError)
      }
    }

    return NextResponse.json({
      message: 'تم إنشاء المهمة بنجاح',
      task
    }, { status: 201 })

  } catch (error) {
    console.error('Create task error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إنشاء المهمة' },
      { status: 500 }
    )
  }
}
