'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Scale, ArrowLeft, Loader2, MapPin, Calendar, DollarSign, FileText } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { FadeIn } from '@/components/animations'
import { useAuthStore } from '@/stores/auth-store'
import { useLanguageStore } from '@/stores/language-store'
import Link from 'next/link'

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

export default function NewTaskPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { user, fetchUser } = useAuthStore()
  const { t, dir } = useLanguageStore()
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)

  // Location data
  const [governorates, setGovernorates] = useState<any[]>([])
  const [cities, setCities] = useState<any[]>([])
  const [courts, setCourts] = useState<any[]>([])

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

  useEffect(() => {
    fetchUser().then(() => setIsLoading(false))
    fetchGovernorates()
  }, [])

  // Fetch cities when governorate changes
  useEffect(() => {
    if (formData.governorateId) {
      fetchCities(formData.governorateId)
    } else {
      setCities([])
      setCourts([])
    }
  }, [formData.governorateId])

  // Fetch courts when city changes
  useEffect(() => {
    if (formData.cityId) {
      fetchCourts(formData.cityId)
    } else {
      setCourts([])
    }
  }, [formData.cityId])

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

  const fetchCities = async (governorateId: string) => {
    try {
      const response = await fetch(`/api/locations?type=cities&governorateId=${governorateId}`)
      const data = await response.json()
      if (response.ok) {
        setCities(data.cities)
      }
    } catch (error) {
      console.error('Fetch cities error:', error)
    }
  }

  const fetchCourts = async (cityId: string) => {
    try {
      const response = await fetch(`/api/locations?type=courts&cityId=${cityId}`)
      const data = await response.json()
      if (response.ok) {
        setCourts(data.courts)
      }
    } catch (error) {
      console.error('Fetch courts error:', error)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault()
    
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

      router.push('/tasks')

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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  if (!user) {
    router.push('/login')
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex flex-col animated-bg" dir={dir}>
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <Scale className="h-8 w-8 text-emerald-600 group-hover:scale-110 transition-transform" />
            <span className="text-xl font-bold text-gray-900">{t('home.title')}</span>
          </Link>
          <Link href="/tasks">
            <Button variant="ghost">
              <ArrowLeft className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
              {t('auth.login.backToHome')}
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <FadeIn direction="up">
            <Card className="shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-emerald-600" />
                  {t('tasks.createNew')}
                </CardTitle>
                <CardDescription>
                  {t('tasks.createDescription')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateTask} className="space-y-6">
                  {/* Title */}
                  <div className="space-y-2">
                    <Label htmlFor="title">{t('tasks.form.title')} *</Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder={t('tasks.form.titlePlaceholder')}
                      required
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="description">{t('tasks.form.description')} *</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder={t('tasks.form.descriptionPlaceholder')}
                      rows={4}
                      required
                    />
                  </div>

                  {/* Governorate */}
                  <div className="space-y-2">
                    <Label>{t('tasks.form.governorate')} *</Label>
                    <Select
                      value={formData.governorateId}
                      onValueChange={(value) => setFormData({ ...formData, governorateId: value, cityId: '', courtId: '' })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t('tasks.form.selectGovernorate')} />
                      </SelectTrigger>
                      <SelectContent>
                        {governorates.map((gov) => (
                          <SelectItem key={gov.id} value={gov.id}>
                            {dir === 'rtl' ? gov.nameAr : gov.nameEn}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* City */}
                  <div className="space-y-2">
                    <Label>{t('tasks.form.city')} *</Label>
                    <Select
                      value={formData.cityId}
                      onValueChange={(value) => setFormData({ ...formData, cityId: value, courtId: '' })}
                      disabled={!formData.governorateId}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t('tasks.form.selectCity')} />
                      </SelectTrigger>
                      <SelectContent>
                        {cities.map((city) => (
                          <SelectItem key={city.id} value={city.id}>
                            {dir === 'rtl' ? city.nameAr : city.nameEn}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Court */}
                  <div className="space-y-2">
                    <Label>{t('tasks.form.court')} *</Label>
                    <Select
                      value={formData.courtId}
                      onValueChange={(value) => setFormData({ ...formData, courtId: value })}
                      disabled={!formData.cityId}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t('tasks.form.selectCourt')} />
                      </SelectTrigger>
                      <SelectContent>
                        {courts.map((court) => (
                          <SelectItem key={court.id} value={court.id}>
                            {dir === 'rtl' ? court.nameAr : court.nameEn}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Task Type */}
                  <div className="space-y-2">
                    <Label>{t('tasks.form.taskType')} *</Label>
                    <Select
                      value={formData.taskType}
                      onValueChange={(value) => setFormData({ ...formData, taskType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t('tasks.form.selectTaskType')} />
                      </SelectTrigger>
                      <SelectContent>
                        {TASK_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {t(type.labelKey)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Deadline */}
                  <div className="space-y-2">
                    <Label htmlFor="deadline">{t('tasks.form.deadline')}</Label>
                    <Input
                      id="deadline"
                      name="deadline"
                      type="date"
                      value={formData.deadline}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Budget */}
                  <div className="space-y-2">
                    <Label htmlFor="budget">{t('tasks.form.budget')}</Label>
                    <Input
                      id="budget"
                      name="budget"
                      type="number"
                      value={formData.budget}
                      onChange={handleChange}
                      placeholder={t('tasks.form.budgetPlaceholder')}
                    />
                  </div>

                  {/* Delivery Method */}
                  <div className="space-y-2">
                    <Label htmlFor="deliveryMethod">{t('tasks.form.deliveryMethod')}</Label>
                    <Input
                      id="deliveryMethod"
                      name="deliveryMethod"
                      value={formData.deliveryMethod}
                      onChange={handleChange}
                      placeholder={t('tasks.form.deliveryMethodPlaceholder')}
                    />
                  </div>

                  {/* Urgent */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="isUrgent"
                      checked={formData.isUrgent}
                      onCheckedChange={(checked) => setFormData({ ...formData, isUrgent: checked as boolean })}
                    />
                    <Label htmlFor="isUrgent" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      {t('tasks.form.isUrgent')}
                    </Label>
                  </div>

                  {/* Submit Button */}
                  <div className="flex gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.back()}
                      className="flex-1"
                    >
                      {t('common.cancel')}
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                      disabled={isCreating}
                    >
                    {isCreating ? (
                        <>
                          <Loader2 className={dir === 'rtl' ? "ml-2 h-4 w-4 animate-spin" : "mr-2 h-4 w-4 animate-spin"} />
                          {t('common.loading')}
                        </>
                      ) : (
                        t('tasks.createNew')
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </FadeIn>
        </div>
      </main>
    </div>
  )
}

