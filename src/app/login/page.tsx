'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Scale, ArrowLeft, Loader2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/stores/auth-store'
import { FadeIn, ScaleIn, BounceOnHover } from '@/components/animations'
import { useLanguageStore } from '@/stores/language-store'
import { LanguageSwitcher } from '@/components/language-switcher'

export default function LoginPage() {
  const router = useRouter()
  const { toast } = useToast()
  const login = useAuthStore(state => state.login)
  const { t, dir } = useLanguageStore()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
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

    try {
      await login(formData.email, formData.password)
      
      toast({
        title: t('common.success'),
        description: t('auth.login.success'),
      })

      // Redirect to tasks page or dashboard
      router.push('/tasks')

    } catch (error) {
      toast({
        title: t('common.error'),
        description: error instanceof Error ? error.message : t('auth.login.failed'),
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
                  {t('auth.login.backToHome')}
                </Link>
              </Button>
            </div>
          </FadeIn>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4">
        <ScaleIn>
          <Card className="w-full max-w-md shadow-2xl hover:shadow-3xl transition-shadow duration-300">
            <CardHeader className="text-center space-y-4">
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
                  <Scale className="h-10 w-10 text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
                  <Loader2 className="h-3 w-3 text-white" />
                </div>
              </div>
              <div>
                <CardTitle className="text-2xl font-bold">{t('auth.login.title')}</CardTitle>
                <CardDescription className="mt-2">
                  {t('auth.login.subtitle')}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <FadeIn direction="up" delay={0.1} className="space-y-2">
                  <Label htmlFor="email" className="text-gray-700">{t('auth.login.email')}</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder={t('auth.login.emailPlaceholder')}
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                  />
                </FadeIn>

                <FadeIn direction="up" delay={0.2} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-gray-700">{t('auth.login.password')}</Label>
                    <Link href="/forgot-password" className="text-sm text-emerald-600 hover:underline">
                      {t('auth.login.forgotPassword')}
                    </Link>
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="******"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                  />
                </FadeIn>

                <FadeIn direction="up" delay={0.3}>
                  <BounceOnHover className="w-full">
                    <Button
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 btn-shine glow-effect"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className={dir === 'rtl' ? "ml-2 h-4 w-4 animate-spin" : "mr-2 h-4 w-4 animate-spin"} />
                          {t('auth.login.submitting')}
                        </>
                      ) : (
                        t('auth.login.submit')
                      )}
                    </Button>
                  </BounceOnHover>
                </FadeIn>

                <FadeIn direction="up" delay={0.4}>
                  <p className="text-center text-gray-600">
                    {t('auth.login.noAccount')}{' '}
                    <Link href="/register" className="text-emerald-600 hover:underline font-semibold">
                      {t('auth.login.registerLink')}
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

