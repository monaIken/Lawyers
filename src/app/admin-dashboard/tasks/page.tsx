'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FileText, CheckCircle, Clock, XCircle, Eye } from 'lucide-react'

type TaskStatus = 'all' | 'open' | 'in_progress' | 'completed' | 'cancelled'

export default function AdminTasksPage() {
  const [tasks, setTasks] = useState<any[]>([])
  const [filter, setFilter] = useState<TaskStatus>('all')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchTasks()
  }, [filter])

  const fetchTasks = async () => {
    try {
      const statusParam = filter === 'all' ? '' : `&status=${filter}`
      const response = await fetch(`/api/admin/tasks?${statusParam}`)
      if (response.ok) {
        const data = await response.json()
        setTasks(data.tasks || [])
      }
    } catch (error) {
      console.error('Fetch tasks error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return <Badge className="bg-blue-100 text-blue-800"><Clock className="ml-1 h-3 w-3" /> مفتوح</Badge>
      case 'in_progress':
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="ml-1 h-3 w-3" /> قيد التنفيذ</Badge>
      case 'completed':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="ml-1 h-3 w-3" /> مكتمل</Badge>
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="ml-1 h-3 w-3" /> ملغى</Badge>
      default:
        return null
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">إدارة المهام</h2>
        <p className="text-gray-600 mt-2">عرض جميع مهام المستخدمين</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {(['all', 'open', 'in_progress', 'completed', 'cancelled'] as TaskStatus[]).map((status) => (
          <Button
            key={status}
            variant={filter === status ? 'default' : 'outline'}
            onClick={() => setFilter(status)}
            size="sm"
          >
            {status === 'all' && 'الكل'}
            {status === 'open' && 'مفتوح'}
            {status === 'in_progress' && 'قيد التنفيذ'}
            {status === 'completed' && 'مكتمل'}
            {status === 'cancelled' && 'ملغى'}
          </Button>
        ))}
      </div>

      {/* Tasks List */}
      {tasks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg">لا توجد مهام</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => (
            <Card key={task.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl mb-2">{task.title}</CardTitle>
                    <CardDescription className="space-y-1">
                      <p><strong>النوع:</strong> {task.taskType}</p>
                      <p><strong>الموقع:</strong> {task.city?.governorate?.nameAr} - {task.city?.nameAr}</p>
                      <p><strong>المحكمة:</strong> {task.court?.nameAr}</p>
                      <p><strong>الميزانية:</strong> {task.budget || 'مفتوح'}</p>
                      <p><strong>تاريخ الإنشاء:</strong> {new Date(task.createdAt).toLocaleDateString('ar-EG')}</p>
                    </CardDescription>
                  </div>
                  {getStatusBadge(task.status)}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4 line-clamp-2">{task.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    {task._count?.bids || 0} عروض
                  </span>
                  <Button variant="outline" size="sm">
                    <Eye className="ml-2 h-4 w-4" />
                    التفاصيل
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

