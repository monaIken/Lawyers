'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  FileText, 
  Loader2, 
  AlertCircle, 
  Search,
  Filter,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  MapPin,
  User,
  DollarSign
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import Link from 'next/link'

export default function AdminTasksPage() {
  const { toast } = useToast()
  
  const [isLoading, setIsLoading] = useState(true)
  const [tasks, setTasks] = useState<any[]>([])
  const [filteredTasks, setFilteredTasks] = useState<any[]>([])
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchTasks()
  }, [])

  useEffect(() => {
    filterTasks()
  }, [tasks, statusFilter, searchQuery])

  const fetchTasks = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/admin/tasks/all')
      const data = await response.json()
      
      if (response.ok) {
        setTasks(data.tasks)
      }
    } catch (error) {
      console.error('Fetch tasks error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filterTasks = () => {
    let filtered = [...tasks]

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(t => t.status === statusFilter)
    }

    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(t => 
        t.title.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.city?.nameAr?.toLowerCase().includes(query)
      )
    }

    setFilteredTasks(filtered)
  }

  const getStatusBadge = (status: string) => {
    const styles: { [key: string]: string } = {
      open: 'bg-green-100 text-green-800',
      in_progress: 'bg-blue-100 text-blue-800',
      delivered: 'bg-purple-100 text-purple-800',
      completed: 'bg-emerald-100 text-emerald-800',
      cancelled: 'bg-gray-100 text-gray-800',
      disputed: 'bg-red-100 text-red-800',
    }
    return styles[status] || 'bg-gray-100 text-gray-800'
  }

  const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
      open: 'مفتوحة',
      in_progress: 'قيد التنفيذ',
      delivered: 'مسلّمة',
      completed: 'مكتملة',
      cancelled: 'ملغاة',
      disputed: 'متنازع عليها',
    }
    return labels[status] || status
  }

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">إدارة المهام</h1>
        <p className="text-gray-600">إدارة ومتابعة جميع المهام في المنصة</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">إجمالي المهام</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{tasks.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">مفتوحة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{tasks.filter(t => t.status === 'open').length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">قيد التنفيذ</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{tasks.filter(t => t.status === 'in_progress').length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">مكتملة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600">{tasks.filter(t => t.status === 'completed').length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('all')}
                className={statusFilter === 'all' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
              >
                الكل ({tasks.length})
              </Button>
              <Button
                variant={statusFilter === 'open' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('open')}
              >
                مفتوحة ({tasks.filter(t => t.status === 'open').length})
              </Button>
              <Button
                variant={statusFilter === 'in_progress' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('in_progress')}
              >
                قيد التنفيذ ({tasks.filter(t => t.status === 'in_progress').length})
              </Button>
              <Button
                variant={statusFilter === 'completed' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('completed')}
              >
                مكتملة ({tasks.filter(t => t.status === 'completed').length})
              </Button>
            </div>

            <div className="relative flex-1 max-w-md">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="ابحث في المهام..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tasks List */}
      {filteredTasks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg">لا توجد مهام</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map((task) => (
            <Card key={task.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="font-bold text-lg">{task.title}</h3>
                      <Badge className={getStatusBadge(task.status)}>
                        {getStatusLabel(task.status)}
                      </Badge>
                      {task.isUrgent && (
                        <Badge variant="destructive">عاجل</Badge>
                      )}
                    </div>

                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{task.description}</p>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        {task.owner?.name}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {task.city?.nameAr} - {task.court?.nameAr}
                      </span>
                      <span className="flex items-center gap-1">
                        <FileText className="h-4 w-4" />
                        {task._count?.bids || 0} عرض
                      </span>
                      {task.budget && (
                        <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                          <DollarSign className="h-4 w-4" />
                          {task.budget}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {new Date(task.createdAt).toLocaleDateString('ar-EG')}
                      </span>
                    </div>

                    {task.assignedLawyer && (
                      <div className="mt-3 p-2 bg-blue-50 rounded text-sm">
                        <span className="text-blue-800">
                          <span className="font-semibold">مسندة إلى:</span> {task.assignedLawyer.user.name}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mr-4">
                    <Link href={`/tasks/${task.id}`}>
                      <Button size="sm" variant="outline">
                        <Eye className="ml-1 h-4 w-4" />
                        عرض
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
