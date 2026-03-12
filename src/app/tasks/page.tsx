'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Scale, Plus, MapPin, Clock, DollarSign, FileText, Filter, Loader2, AlertCircle, CheckCircle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { FadeIn, StaggerContainer, StaggerItem, AnimatedCard, BounceOnHover } from '@/components/animations'
import { useAuthStore } from '@/stores/auth-store'
import { useLanguageStore } from '@/stores/language-store'
import { Navbar } from '@/components/navbar'

const TASK_TYPES = [
  { value: 'submit_memo', labelKey: 'tasks.types.submit_memo' },
  { value: 'extract_certificate', labelKey: 'tasks.types.extract_certificate' },
  { value: 'follow_announcement', labelKey: 'tasks.types.follow_announcement' },
  { value: 'file_case', labelKey: 'tasks.types.file_case' },
  { value: 'copy_file', labelKey: 'tasks.types.copy_file' },
  { value: 'receive_judgment', labelKey: 'tasks.types.receive_judgment' },
  { value: 'execution_followup', labelKey: 'tasks.types.execution_followup' },
  { value: 'other', labelKey: 'tasks.types.other' },
]

export default function TasksPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { user, fetchUser, logout } = useAuthStore()
  const { t, dir } = useLanguageStore()
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [tasks, setTasks] = useState<any[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalTasks, setTotalTasks] = useState(0)
  
  // Filters
  const [filters, setFilters] = useState({
    cityId: '',
    courtId: '',
    taskType: '',
    isUrgent: '',
  })

  // Form data
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    governorateId: '',
    cityId: '',
    courtId: '',
    taskType: '',
    deadline: '',
    isUrgent: false,
    budget: '',
    deliveryMethod: '',
  })

  // Location data
  const [governorates, setGovernorates] = useState<any[]>([])
  const [cities, setCities] = useState<any[]>([])
  const [courts, setCourts] = useState<any[]>([])
  const [filterCities, setFilterCities] = useState<any[]>([])
  const [filterCourts, setFilterCourts] = useState<any[]>([])

  // Fetch user and initial data
  useEffect(() => {
    fetchUser().finally(() => setIsLoading(false))
    fetchTasks()
    fetchGovernorates()
  }, [])

  // Fetch tasks with filters
  useEffect(() => {
    fetchTasks(1)
  }, [filters])

  // Fetch cities when governorate changes
  useEffect(() => {
    if (formData.governorateId) {
      fetchCities(formData.governorateId, setCities)
    } else {
      setCities([])
    }
  }, [formData.governorateId])

  // Fetch courts when city changes
  useEffect(() => {
    if (formData.cityId) {
      fetchCourts(formData.cityId, setCourts)
    } else {
      setCourts([])
    }
  }, [formData.cityId])

  // Fetch filter cities when governorate filter changes
  useEffect(() => {
    const governorateId = filters.cityId ? cities.find(c => c.id === filters.cityId)?.governorateId : ''
    if (governorateId) {
      fetchCities(governorateId, setFilterCities)
    }
  }, [filters.cityId])

  // Fetch filter courts when city filter changes
  useEffect(() => {
    if (filters.cityId) {
      fetchCourts(filters.cityId, setFilterCourts)
    } else {
      setFilterCourts([])
    }
  }, [filters.cityId])

  const fetchTasks = async (page: number = 1) => {
    try {
      const params = new URLSearchParams()
      if (filters.cityId) params.append('cityId', filters.cityId)
      if (filters.courtId) params.append('courtId', filters.courtId)
      if (filters.taskType) params.append('taskType', filters.taskType)
      if (filters.isUrgent) params.append('isUrgent', filters.isUrgent)
      params.append('page', page.toString())
      params.append('limit', '10')

      const response = await fetch(`/api/tasks?${params}`)
      const data = await response.json()
      
      if (response.ok) {
        setTasks(data.tasks)
        setCurrentPage(data.pagination.page)
        setTotalPages(data.pagination.totalPages)
        setTotalTasks(data.pagination.totalTasks)
      }
    } catch (error) {
      console.error('Fetch tasks error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchGovernorates = async () => {
    try {
      const response = await fetch('/api/locations?type=governorates')
      const data = await response.json()
      if (response.ok) {
        setGovernorates(data.governorates)
      }
    } catch (error) {
      console.error('Fetch governorates error:', error)
    }
  }

  const fetchCities = async (governorateId: string, setter: (cities: any[]) => void) => {
    try {
      const response = await fetch(`/api/locations?type=cities&governorateId=${governorateId}`)
      const data = await response.json()
      if (response.ok) {
        setter(data.cities)
      }
    } catch (error) {
      console.error('Fetch cities error:', error)
    }
  }

  const fetchCourts = async (cityId: string, setter: (courts: any[]) => void) => {
    try {
      const response = await fetch(`/api/locations?type=courts&cityId=${cityId}`)
      const data = await response.json()
      if (response.ok) {
        setter(data.courts)
      }
    } catch (error) {
      console.error('Fetch courts error:', error)
    }
  }

  const handleCreateButtonClick = () => {
    if (!user) {
      router.push('/login')
      return
    }
    setIsDialogOpen(true)
  }

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Check if user is logged in
    if (!user) {
      router.push('/login')
      return
    }
    
    setIsCreating(true)

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || t('common.error'))
      }

      toast({
        title: t('common.success'),
        description: data.message,
      })

      setIsDialogOpen(false)
      setFormData({
        title: '',
        description: '',
        governorateId: '',
        cityId: '',
        courtId: '',
        taskType: '',
        deadline: '',
        isUrgent: false,
        budget: '',
        deliveryMethod: '',
      })
      fetchTasks()

    } catch (error) {
      toast({
        title: t('common.error'),
        description: error instanceof Error ? error.message : t('common.error'),
        variant: 'destructive',
      })
    } finally {
      setIsCreating(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push('/')
    router.refresh()
  }

  const getTaskTypeLabel = (type: string) => {
    const taskType = TASK_TYPES.find(t => t.value === type)
    return taskType ? t(taskType.labelKey) : type
  }

  const isDeadlineUrgent = (deadline: string | null) => {
    if (!deadline) return false
    const deadlineDate = new Date(deadline)
    const now = new Date()
    const diffDays = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return diffDays <= 2
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col animated-bg" dir={dir}>
      <Navbar showTasksLink={false} showCreateTask={true} />
      
      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Filters */}
        <FadeIn direction="up" className="mb-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-emerald-600" />
                {t('tasks.filters.title')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>{t('tasks.filters.city')}</Label>
                  <Select
                    value={filters.cityId}
                    onValueChange={(value) => setFilters({ ...filters, cityId: value, courtId: '' })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('tasks.filters.allCities')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{t('tasks.filters.allCities')}</SelectItem>
                      {filterCities.map((city) => (
                        <SelectItem key={city.id} value={city.id}>
                          {dir === 'rtl' ? city.nameAr : city.nameEn}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>{t('tasks.filters.court')}</Label>
                  <Select
                    value={filters.courtId}
                    onValueChange={(value) => setFilters({ ...filters, courtId: value })}
                    disabled={!filters.cityId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('tasks.filters.allCourts')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{t('tasks.filters.allCourts')}</SelectItem>
                      {filterCourts.map((court) => (
                        <SelectItem key={court.id} value={court.id}>
                          {dir === 'rtl' ? court.nameAr : court.nameEn}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>{t('tasks.filters.taskType')}</Label>
                  <Select
                    value={filters.taskType}
                    onValueChange={(value) => setFilters({ ...filters, taskType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('tasks.filters.allTypes')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{t('tasks.filters.allTypes')}</SelectItem>
                      {TASK_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {t(type.labelKey)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>{t('tasks.filters.urgency')}</Label>
                  <Select
                    value={filters.isUrgent}
                    onValueChange={(value) => setFilters({ ...filters, isUrgent: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('tasks.filters.all')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{t('tasks.filters.all')}</SelectItem>
                      <SelectItem value="true">{t('tasks.filters.urgentOnly')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </FadeIn>

        {/* Tasks List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-emerald-600" />
              <p className="text-gray-500">{t('common.loading')}</p>
            </div>
          </div>
        ) : tasks.length === 0 ? (
          <FadeIn direction="up">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <AlertCircle className="h-10 w-10 text-gray-400" />
                </div>
                <p className="text-gray-600 text-lg mb-4">{t('tasks.list.noTasks')}</p>
                {!user && (
                  <p className="text-sm text-gray-500 mb-4">{t('tasks.list.loginToCreate')}</p>
                )}
                <BounceOnHover>
                  <Button onClick={() => user ? setIsDialogOpen(true) : router.push('/login')} className="bg-emerald-600 hover:bg-emerald-700 btn-shine">
                    <Plus className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                    {user ? t('tasks.list.createFirst') : t('tasks.list.loginToCreateButton')}
                  </Button>
                </BounceOnHover>
              </CardContent>
            </Card>
          </FadeIn>
        ) : (
          <StaggerContainer staggerDelay={0.1} className="grid gap-4">
            {tasks.map((task, index) => (
              <StaggerItem key={task.id}>
                <Link href={`/tasks/${task.id}`}>
                  <AnimatedCard delay={index * 0.05}>
                    <Card className="hover:shadow-xl transition-all card-lift cursor-pointer border-2 hover:border-emerald-200">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <CardTitle className="text-xl">{task.title}</CardTitle>
                              {task.isUrgent && (
                                <Badge variant="destructive" className="animate-pulse">{t('tasks.list.urgent')}</Badge>
                              )}
                              {isDeadlineUrgent(task.deadline) && !task.isUrgent && (
                                <Badge className="bg-orange-500 hover:bg-orange-600">{t('tasks.list.expiringSoon')}</Badge>
                              )}
                              {task.userBidStatus === 'pending' && (
                                <Badge className="bg-yellow-500 hover:bg-yellow-600">{t('tasks.list.alreadyApplied')}</Badge>
                              )}
                              {task.userBidStatus === 'accepted' && (
                                <Badge className="bg-green-500 hover:bg-green-600">{t('tasks.list.bidAccepted')}</Badge>
                              )}
                              {task.userBidStatus === 'rejected' && (
                                <Badge className="bg-red-500 hover:bg-red-600">{t('tasks.list.bidRejected')}</Badge>
                              )}
                            </div>
                            <CardDescription className="flex items-center gap-4 text-sm flex-wrap">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-4 w-4 text-emerald-600" />
                                {task.city?.governorate?.nameAr} - {task.city?.nameAr} - {task.court?.nameAr}
                              </span>
                              <span className="flex items-center gap-1">
                                <FileText className="h-4 w-4 text-blue-600" />
                                {getTaskTypeLabel(task.taskType)}
                              </span>
                              {task.deadline && (
                                <span className="flex items-center gap-1">
                                  <Clock className="h-4 w-4 text-orange-600" />
                                  {new Date(task.deadline).toLocaleDateString(dir === 'rtl' ? 'ar-EG' : 'en-US')}
                                </span>
                              )}
                            </CardDescription>
                          </div>
                          {task.budget && (
                            <div className="flex items-center gap-1 text-emerald-600 font-bold text-lg bg-emerald-50 px-3 py-1 rounded-full">
                              <DollarSign className="h-4 w-4" />
                              {task.budget}
                            </div>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-600 mb-4 line-clamp-2">{task.description}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1 bg-blue-50 px-2 py-1 rounded">
                              <CheckCircle className="h-4 w-4 text-blue-600" />
                              {task._count.bids} {t('tasks.list.bids')}
                            </span>
                            <span>{t('taskDetail.createdAt')}: {new Date(task.createdAt).toLocaleDateString(dir === 'rtl' ? 'ar-EG' : 'en-US')}</span>
                          </div>
                          <div className="flex gap-2">
                            {user?.lawyer?.isVerified && task.status === 'open' && task.owner.id !== user.id && (
                              task.userBidStatus ? (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  disabled
                                  className="bg-gray-100 cursor-default"
                                >
                                  {task.userBidStatus === 'pending' && t('tasks.list.alreadyApplied')}
                                  {task.userBidStatus === 'accepted' && t('tasks.list.bidAccepted')}
                                  {task.userBidStatus === 'rejected' && t('tasks.list.bidRejected')}
                                </Button>
                              ) : (
                                <Button 
                                  size="sm" 
                                  className="bg-emerald-600 hover:bg-emerald-700"
                                  onClick={(e) => {
                                    e.preventDefault()
                                    router.push(`/tasks/${task.id}`)
                                  }}
                                >
                                  {t('tasks.list.submitBid')}
                                </Button>
                              )
                            )}
                            <Button size="sm" variant="outline" className="hover:bg-emerald-50 hover:border-emerald-300 transition-colors">
                              {t('tasks.list.viewDetails')}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </AnimatedCard>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <FadeIn direction="up" className="mt-6">
            <Card>
              <CardContent className="flex items-center justify-between py-4">
                <div className="text-sm text-gray-500">
                  {t('common.showing')} {((currentPage - 1) * 10) + 1} - {Math.min(currentPage * 10, totalTasks)} {t('common.of')} {totalTasks}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchTasks(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    {dir === 'rtl' ? '→' : '←'} {t('common.prev')}
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        variant={page === currentPage ? 'default' : 'outline'}
                        size="sm"
                        className={page === currentPage ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                        onClick={() => fetchTasks(page)}
                      >
                        {page}
                      </Button>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchTasks(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    {t('common.next')} {dir === 'rtl' ? '←' : '→'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        )}
      </main>
    </div>
  )
}

