'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Scale, ArrowLeft, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { FadeIn, StaggerContainer, StaggerItem, ScaleIn, BounceOnHover } from '@/components/animations'
import { useLanguageStore } from '@/stores/language-store'
import { LanguageSwitcher } from '@/components/language-switcher'

export default function RegisterPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { t, dir } = useLanguageStore()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    phone: '',
    syndicateCardNumber: '',
    professionalTitle: '',
    specialization: '',
    whatsappNumber: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: t('common.error'),
        description: t('auth.register.passwordMismatch'),
        variant: 'destructive',
      })
      setIsLoading(false)
      return
    }

    // Validate password length
    if (formData.password.length < 6) {
      toast({
        title: t('common.error'),
        description: t('auth.register.passwordTooShort'),
        variant: 'destructive',
      })
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          phone: formData.phone,
          syndicateCardNumber: formData.syndicateCardNumber,
          professionalTitle: formData.professionalTitle,
          specialization: formData.specialization,
          whatsappNumber: formData.whatsappNumber,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || t('auth.register.failed'))
      }

      toast({
        title: t('common.success'),
        description: data.message,
      })

      // Redirect to login page after successful registration
      setTimeout(() => {
        router.push('/login')
      }, 2000)

    } catch (error) {
      toast({
        title: t('common.error'),
        description: error instanceof Error ? error.message : t('auth.register.failed'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex flex-col animated-bg" dir={dir}>
      {/* Header */}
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
              <Button variant="ghost" asChild className="hover:bg-emerald-50 transition-colors">
                <Link href="/">
                  <ArrowLeft className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                  {t('auth.register.backToHome')}
                </Link>
              </Button>
            </div>
          </FadeIn>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 py-8">
        <ScaleIn>
          <Card className="w-full max-w-2xl shadow-2xl hover:shadow-3xl transition-shadow duration-300">
            <CardHeader className="text-center space-y-4">
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
                  <Scale className="h-10 w-10 text-white" />
                </div>
              </div>
              <div>
                <CardTitle className="text-2xl font-bold">{t('auth.register.registerTitle')}</CardTitle>
                <CardDescription className="mt-2">
                  {t('auth.register.registerSubtitle')}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Personal Information */}
                <StaggerContainer>
                  <StaggerItem>
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 mb-4">
                        <CheckCircle className="h-5 w-5 text-emerald-600" />
                        <h3 className="font-semibold">{t('auth.register.personalInfo')}</h3>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name" className="text-gray-700">{t('auth.register.name')} *</Label>
                          <Input
                            id="name"
                            name="name"
                            placeholder="أحمد محمد أحمد"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="focus:ring-2 focus:ring-emerald-500 transition-all"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="email" className="text-gray-700">{t('auth.register.email')} *</Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="lawyer@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="focus:ring-2 focus:ring-emerald-500 transition-all"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="phone" className="text-gray-700">{t('auth.register.phone')}</Label>
                          <Input
                            id="phone"
                            name="phone"
                            placeholder="+20 1xx xxxx xxxx"
                            value={formData.phone}
                            onChange={handleChange}
                            className="focus:ring-2 focus:ring-emerald-500 transition-all"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="whatsappNumber" className="text-gray-700">{t('auth.register.whatsappNumber')} *</Label>
                          <Input
                            id="whatsappNumber"
                            name="whatsappNumber"
                            placeholder="+20 1xx xxxx xxxx"
                            value={formData.whatsappNumber}
                            onChange={handleChange}
                            required
                            className="focus:ring-2 focus:ring-emerald-500 transition-all"
                          />
                        </div>
                      </div>
                    </div>
                  </StaggerItem>

                  {/* Professional Information */}
                  <StaggerItem>
                    <div className="space-y-4 pt-4 border-t">
                      <div className="flex items-center gap-2 mb-4">
                        <CheckCircle className="h-5 w-5 text-emerald-600" />
                        <h3 className="font-semibold">{t('auth.register.professionalInfo')}</h3>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="syndicateCardNumber" className="text-gray-700">{t('auth.register.syndicateCardNumber')} *</Label>
                          <Input
                            id="syndicateCardNumber"
                            name="syndicateCardNumber"
                            placeholder="xxxxx"
                            value={formData.syndicateCardNumber}
                            onChange={handleChange}
                            required
                            className="focus:ring-2 focus:ring-emerald-500 transition-all"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="professionalTitle" className="text-gray-700">{t('auth.register.professionalTitle')}</Label>
                          <Input
                            id="professionalTitle"
                            name="professionalTitle"
                            placeholder="محامي / مستشار / ..."
                            value={formData.professionalTitle}
                            onChange={handleChange}
                            className="focus:ring-2 focus:ring-emerald-500 transition-all"
                          />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="specialization" className="text-gray-700">{t('auth.register.specialization')} {t('auth.register.specializationOptional')}</Label>
                          <Input
                            id="specialization"
                            name="specialization"
                            placeholder="قضايا أسرة / جنائي / تجاري / ..."
                            value={formData.specialization}
                            onChange={handleChange}
                            className="focus:ring-2 focus:ring-emerald-500 transition-all"
                          />
                        </div>
                      </div>
                    </div>
                  </StaggerItem>

                  {/* Password */}
                  <StaggerItem>
                    <div className="space-y-4 pt-4 border-t">
                      <div className="flex items-center gap-2 mb-4">
                        <CheckCircle className="h-5 w-5 text-emerald-600" />
                        <h3 className="font-semibold">{t('auth.register.password')}</h3>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="password" className="text-gray-700">{t('auth.register.password')} *</Label>
                          <Input
                            id="password"
                            name="password"
                            type="password"
                            placeholder="******"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            minLength={6}
                            className="focus:ring-2 focus:ring-emerald-500 transition-all"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="confirmPassword" className="text-gray-700">{t('auth.register.confirmPassword')} *</Label>
                          <Input
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            placeholder="******"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                            minLength={6}
                            className="focus:ring-2 focus:ring-emerald-500 transition-all"
                          />
                        </div>
                      </div>
                    </div>
                  </StaggerItem>
                </StaggerContainer>

                {/* Info Box */}
                <FadeIn direction="up" delay={0.3}>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-blue-800">
                        <p className="font-semibold mb-1">{t('auth.register.noteTitle')}</p>
                        <p>{t('auth.register.noteDescription')}</p>
                      </div>
                    </div>
                  </div>
                </FadeIn>

                {/* Submit Button */}
                <FadeIn direction="up" delay={0.4}>
                  <BounceOnHover className="w-full">
                    <Button
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 btn-shine glow-effect"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className={dir === 'rtl' ? "ml-2 h-4 w-4 animate-spin" : "mr-2 h-4 w-4 animate-spin"} />
                          {t('auth.register.submitting')}
                        </>
                      ) : (
                        t('auth.register.submit')
                      )}
                    </Button>
                  </BounceOnHover>
                </FadeIn>

                {/* Login Link */}
                <FadeIn direction="up" delay={0.5}>
                  <p className="text-center text-gray-600">
                    {t('auth.register.hasAccount')}{' '}
                    <Link href="/login" className="text-emerald-600 hover:underline font-semibold">
                      {t('auth.register.loginLink')}
                    </Link>
                  </p>
                </FadeIn>
              </form>
            </CardContent>
          </Card>
        </ScaleIn>
      </main>
    </div>
  )
}

