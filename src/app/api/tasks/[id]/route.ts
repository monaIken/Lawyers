import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// GET /api/tasks/[id] - Get single task details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    console.log('Getting task:', id)
    
    const task = await db.task.findUnique({
      where: { id },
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
          include: {
            lawyer: {
              select: {
                id: true,
                userId: true,
                averageRating: true,
                tasksCompleted: true,
                isVerified: true,
                user: {
                  select: {
                    id: true,
                    name: true,
                  }
                }
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        },
        documents: {
          select: {
            id: true,
            fileName: true,
            fileUrl: true,
            fileSize: true,
            fileType: true,
          }
        },
        assignedLawyer: {
          select: {
            id: true,
            user: {
              select: {
                id: true,
                name: true,
              }
            }
          }
        }
      }
    })

    if (!task) {
      return NextResponse.json(
        { error: 'المهمة غير موجودة' },
        { status: 404 }
      )
    }

    return NextResponse.json({ task })

  } catch (error) {
    console.error('Get task error:', error)
    console.error('Error stack:', error instanceof Error ? error.stack : 'unknown')
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب بيانات المهمة' },
      { status: 500 }
    )
  }
}
