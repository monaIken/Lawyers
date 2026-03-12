'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  Scale, ArrowLeft, Loader2, User, Mail, Phone, Clock, 
  Star, CheckCircle, Shield, Settings, LogOut, FileText, 
  TrendingUp, Award
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/stores/auth-store'
import { FadeIn, StaggerContainer, StaggerItem, ScaleIn } from '@/components/animations'
import { useLanguageStore } from '@/stores/language-store'
import { LanguageSwitcher } from '@/components/language-switcher'

export default function ProfilePage() {
  const router = useRouter()
  const { toast } = useToast()
  const { user, fetchUser, setUser } = useAuthStore()
  const { t, dir } = useLanguageStore()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    whatsappNumber: '',
    professionalTitle: '',
    specialization: '',
    bio: '',
    workingHours: '',
  })

  useEffect(() => {
    fetchUser().then(() => setIsLoading(false))
  }, [fetchUser])

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        whatsappNumber: user.lawyer?.whatsappNumber || '',
        professionalTitle: user.lawyer?.professionalTitle || '',
        specialization: user.lawyer?.specialization || '',
        bio: user.lawyer?.bio || '',
        workingHours: user.lawyer?.workingHours || '',
      })
    }
  }, [user])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch (error) {
      console.error('Logout error:', error)
    }
    setUser(null)
    router.push('/')
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          lawyer: {
            whatsappNumber: formData.whatsappNumber,
            professionalTitle: formData.professionalTitle,
            specialization: formData.specialization,
            bio: formData.bio,
            workingHours: formData.workingHours,
          }
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || t('profile.error'))

      setUser(data.user)
      setIsEditing(false)
      toast({ title: t('common.success'), description: t('profile.success') })
    } catch (error) {
      toast({ title: t('common.error'), description: error instanceof Error ? error.message : t('profile.error'), variant: 'destructive' })
    } finally {
      setIsSaving(false)
    }
  }

  // Helper functions to avoid nested ternary issues in JSX
  const getButtonIcon = () => {
    if (isSaving) {
      return <Loader2 className={dir === 'rtl' ? "ml-2 h-4 w-4 animate-spin" : "mr-2 h-4 w-4 animate-spin"} />
    }
    if (!isEditing) {
      return <Settings className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
    }
    return null
  }

  const getButtonText = () => {
    if (isSaving) return t('profile.saving')
    if (isEditing) return t('profile.save')
    return t('common.edit')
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

  const getVerificationBadge = () => {
    if (!user.lawyer) return null
    const status = user.lawyer.verificationStatus
    const colors: Record<string, string> = { approved: 'bg-green-100 text-green-800', pending: 'bg-yellow-100 text-yellow-800', rejected: 'bg-red-100 text-red-800' }
    const labels: Record<string, string> = { approved: t('profile.verification.verified'), pending: t('profile.verification.pending'), rejected: t('profile.verification.rejected') }
    return (
      <Badge className={colors[status] || colors.pending}>
        <Shield className="w-3 h-3 mr-1" />
        {labels[status] || t('profile.verification.pending')}
      </Badge>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex flex-col" dir={dir}>
      <header className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <FadeIn direction={dir === 'rtl' ? 'left' : 'right'} className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2 group">
              <Scale className="h-8 w-8 text-emerald-600 group-hover:scale-110 transition-transform" />
              <span className="text-xl font-bold text-gray-900">{t('home.title')}</span>
            </Link>
          </FadeIn>
          <FadeIn direction={dir === 'rtl' ? 'right' : 'left'}>
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <Button variant="ghost" asChild className="hover:bg-emerald-50">
                <Link href="/">
                  <ArrowLeft className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                  {t('auth.login.backToHome')}
                </Link>
              </Button>
            </div>
          </FadeIn>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <ScaleIn>
            <Card className="shadow-xl overflow-hidden">
              <div className="h-32 bg-gradient-to-r from-emerald-500 to-teal-600 relative" />
              <CardContent className="relative pb-6">
                <div className="flex flex-col md:flex-row items-center md:items-end gap-4 -mt-16">
                  <Avatar className="w-24 h-24 border-4 border-white shadow-lg">
                    <AvatarImage src={user.lawyer?.profileImage || ''} />
                    <AvatarFallback className="bg-emerald-100 text-emerald-600 text-2xl">{user.name?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 text-center md:text-right mb-2 pt-12 mt-4">
                    <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
                      <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
                      {getVerificationBadge()}
                    </div>
                    <p className="text-gray-500">{user.email}</p>
                  </div>
                  <div className="flex gap-2 mb-2">
                    <Button variant={isEditing ? "default" : "outline"} onClick={() => isEditing ? handleSave() : setIsEditing(true)} disabled={isSaving}>
                      {getButtonIcon()}
                      {getButtonText()}
                    </Button>
                    {isEditing && <Button variant="ghost" onClick={() => setIsEditing(false)}>{t('common.cancel')}</Button>}
                    <Button variant="ghost" onClick={handleLogout} className="hover:bg-red-50 hover:text-red-600">
                      <LogOut className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </ScaleIn>

          {user.lawyer && (
            <FadeIn direction="up" delay={0.1}>
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-emerald-600" />
                    {t('profile.stats.title')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <StaggerContainer className="grid md:grid-cols-3 gap-4">
                    <StaggerItem>
                      <div className="bg-emerald-50 rounded-xl p-4 text-center">
                        <FileText className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-emerald-600">{user.lawyer.tasksCompleted}</div>
                        <div className="text-sm text-gray-600">{t('profile.stats.completedTasks')}</div>
                      </div>
                    </StaggerItem>
                    <StaggerItem>
                      <div className="bg-blue-50 rounded-xl p-4 text-center">
                        <Clock className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-blue-600">{user.lawyer.tasksInProgress}</div>
                        <div className="text-sm text-gray-600">{t('profile.stats.inProgressTasks')}</div>
                      </div>
                    </StaggerItem>
                    <StaggerItem>
                      <div className="bg-yellow-50 rounded-xl p-4 text-center">
                        <Star className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-yellow-600">{user.lawyer.averageRating > 0 ? user.lawyer.averageRating.toFixed(1) : '-'}</div>
                        <div className="text-sm text-gray-600">{t('profile.stats.averageRating')}</div>
                      </div>
                    </StaggerItem>
                  </StaggerContainer>
                  <div className="grid md:grid-cols-2 gap-4 mt-4">
                    <div className="bg-purple-50 rounded-xl p-4 text-center">
                      <Award className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                      <div className="text-lg font-bold text-purple-600">{user.lawyer.completionRate > 0 ? `${user.lawyer.completionRate}%` : '-'}</div>
                      <div className="text-sm text-gray-600">{t('profile.stats.completionRate')}</div>
                    </div>
                    <div className="bg-orange-50 rounded-xl p-4 text-center">
                      <CheckCircle className="h-6 w-6 text-orange-600 mx-auto mb-2" />
                      <div className="text-lg font-bold text-orange-600">{user.lawyer.onTimeDeliveryRate > 0 ? `${user.lawyer.onTimeDeliveryRate}%` : '-'}</div>
                      <div className="text-sm text-gray-600">{t('profile.stats.onTimeRate')}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </FadeIn>
          )}

          <FadeIn direction="up" delay={0.2}>
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-emerald-600" />
                  {t('profile.personalInfo')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-700">{t('profile.name')}</Label>
                    {isEditing ? (
                      <Input name="name" value={formData.name} onChange={handleChange} className="focus:ring-2 focus:ring-emerald-500" />
                    ) : (
                      <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg"><User className="h-4 w-4 text-gray-400" /><span>{user.name}</span></div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700">{t('profile.email')}</Label>
                    <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg"><Mail className="h-4 w-4 text-gray-400" /><span>{user.email}</span></div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700">{t('profile.phone')}</Label>
                    {isEditing ? (
                      <Input name="phone" value={formData.phone} onChange={handleChange} className="focus:ring-2 focus:ring-emerald-500" />
                    ) : (
                      <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg"><Phone className="h-4 w-4 text-gray-400" /><span>{user.phone || '-'}</span></div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </FadeIn>

          {user.lawyer && (
            <FadeIn direction="up" delay={0.3}>
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Scale className="h-5 w-5 text-emerald-600" />
                    {t('profile.professionalInfo')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-gray-700">{t('profile.syndicateCardNumber')}</Label>
                      <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg"><Shield className="h-4 w-4 text-gray-400" /><span>{user.lawyer.syndicateCardNumber}</span></div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-700">{t('profile.whatsappNumber')}</Label>
                      {isEditing ? (
                        <Input name="whatsappNumber" value={formData.whatsappNumber} onChange={handleChange} className="focus:ring-2 focus:ring-emerald-500" />
                      ) : (
                        <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg"><Phone className="h-4 w-4 text-gray-400" /><span>{user.lawyer.whatsappNumber}</span></div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-700">{t('profile.professionalTitle')}</Label>
                      {isEditing ? (
                        <Input name="professionalTitle" value={formData.professionalTitle} onChange={handleChange} className="focus:ring-2 focus:ring-emerald-500" />
                      ) : (
                        <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg"><Award className="h-4 w-4 text-gray-400" /><span>{user.lawyer.professionalTitle || '-'}</span></div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-700">{t('profile.specialization')}</Label>
                      {isEditing ? (
                        <Input name="specialization" value={formData.specialization} onChange={handleChange} className="focus:ring-2 focus:ring-emerald-500" />
                      ) : (
                        <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg"><Scale className="h-4 w-4 text-gray-400" /><span>{user.lawyer.specialization || '-'}</span></div>
                      )}
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label className="text-gray-700">{t('profile.bio')}</Label>
                      {isEditing ? (
                        <Textarea name="bio" value={formData.bio} onChange={handleChange} rows={4} className="focus:ring-2 focus:ring-emerald-500" placeholder={t('profile.bio')} />
                      ) : (
                        <div className="p-3 bg-gray-50 rounded-lg min-h-[80px]"><span className="text-gray-600">{user.lawyer.bio || '-'}</span></div>
                      )}
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label className="text-gray-700">{t('profile.workingHours')}</Label>
                      {isEditing ? (
                        <Input name="workingHours" value={formData.workingHours} onChange={handleChange} className="focus:ring-2 focus:ring-emerald-500" placeholder="مثال: 9ص - 6م" />
                      ) : (
                        <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg"><Clock className="h-4 w-4 text-gray-400" /><span>{user.lawyer.workingHours || '-'}</span></div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </FadeIn>
          )}
        </div>
      </main>
    </div>
  )
}

