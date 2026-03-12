'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Scale, Users, ShieldCheck, MapPin, Clock, FileText, Star, Zap, MessageSquare, CheckCircle, LogOut, Loader2, User, Plus } from 'lucide-react'
import { FadeIn, StaggerContainer, StaggerItem, AnimatedCard, Float, ScaleIn, BounceOnHover } from '@/components/animations'
import { motion } from 'framer-motion'
import { useAuthStore, type User } from '@/stores/auth-store'
import { useLanguageStore } from '@/stores/language-store'
import { LanguageSwitcher } from '@/components/language-switcher'
import { NotificationsDropdown } from '@/components/notifications-dropdown'

export default function Home() {
  const router = useRouter()
  const { user, fetchUser, logout } = useAuthStore()
  const { t, dir } = useLanguageStore()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchUser().finally(() => setIsLoading(false))
  }, [fetchUser])

  const handleLogout = async () => {
    await logout()
    router.push('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex flex-col animated-bg" dir={dir}>
      {/* Navigation */}
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <FadeIn direction={dir === 'rtl' ? 'left' : 'right'} className="flex items-center gap-2">
            <Scale className="h-8 w-8 text-emerald-600" />
            <span className="text-2xl font-bold text-gray-900">{t('home.title')}</span>
          </FadeIn>
          <nav className="hidden md:flex items-center gap-6">
            <FadeIn delay={0.1} direction="down">
              <a href="#features" className="text-gray-600 hover:text-emerald-600 transition-colors relative group">
                {t('nav.features')}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-600 transition-all group-hover:w-full" />
              </a>
            </FadeIn>
            <FadeIn delay={0.2} direction="down">
              <a href="#how-it-works" className="text-gray-600 hover:text-emerald-600 transition-colors relative group">
                {t('nav.howItWorks')}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-600 transition-all group-hover:w-full" />
              </a>
            </FadeIn>
            <FadeIn delay={0.3} direction="down">
              <a href="#trust" className="text-gray-600 hover:text-emerald-600 transition-colors relative group">
                {t('nav.trust')}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-600 transition-all group-hover:w-full" />
              </a>
            </FadeIn>
          </nav>
          
          {!isLoading && (
            <FadeIn direction={dir === 'rtl' ? 'right' : 'left'} className="flex items-center gap-3">
              <LanguageSwitcher />
              {user ? (
                <>
                  <NotificationsDropdown />
                  <Link href="/tasks/new">
                    <Button className="bg-emerald-600 hover:bg-emerald-700">
                      <Plus className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                      {t('tasks.createNew')}
                    </Button>
                  </Link>
                  <Link href="/tasks">
                    <Button variant="ghost" className="hover:bg-emerald-50 transition-colors">
                      <FileText className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                      {t('nav.tasks')}
                    </Button>
                  </Link>
                  <Link href="/profile">
                    <Button variant="ghost" className="hover:bg-emerald-50 transition-colors">
                      <User className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                      {t('nav.profile')}
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    onClick={handleLogout}
                    className="hover:bg-red-50 hover:text-red-600 transition-colors"
                  >
                    <LogOut className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                    {t('nav.logout')}
                  </Button>
                  <div className="flex items-center gap-2 bg-emerald-100 px-3 py-1.5 rounded-full">
                    <Link href="/profile">
                      <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-emerald-700 transition-colors">
                        <span className="text-white text-sm font-bold">
                          {user.name?.charAt(0) || 'U'}
                        </span>
                      </div>
                    </Link>
                    <Link href="/profile" className="cursor-pointer hover:text-emerald-800 transition-colors">
                      <span className="text-emerald-700 font-medium text-sm">{user.name}</span>
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <Button variant="ghost" asChild className="hover:bg-emerald-50 transition-colors">
                    <Link href="/login">{t('nav.login')}</Link>
                  </Button>
                  <Button className="bg-emerald-600 hover:bg-emerald-700 btn-shine glow-effect transition-all" asChild>
                    <Link href="/register">{t('nav.register')}</Link>
                  </Button>
                </>
              )}
            </FadeIn>
          )}
          
          {isLoading && (
            <FadeIn direction={dir === 'rtl' ? 'right' : 'left'}>
              <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
            </FadeIn>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        {/* Floating decorative elements */}
        <Float className="absolute top-20 left-10 w-20 h-20 bg-emerald-100 rounded-full opacity-50 blur-xl" />
        <Float className="absolute bottom-20 right-10 w-32 h-32 bg-teal-100 rounded-full opacity-50 blur-xl" duration={8} />
        <Float className="absolute top-1/2 left-1/4 w-16 h-16 bg-cyan-100 rounded-full opacity-40 blur-xl" duration={7} />
        
        {/* Mobile Phone Animation - Bigger with solid border */}
        <Float duration={5} className={`absolute right-[5%] top-1/4 hidden xl:block ${dir === 'ltr' ? 'left-[5%] right-auto' : ''}`}>
          <div className="relative w-72 h-[34rem] bg-gradient-to-b from-gray-800 to-gray-900 rounded-[3.5rem] p-4 shadow-2xl border-4 border-gray-700">
            {/* Phone notch */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-7 bg-gray-900 rounded-full" />
            {/* Phone screen */}
            <div className="w-full h-full bg-white rounded-[3rem] overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-teal-600" />
              <div className={`absolute bottom-6 ${dir === 'rtl' ? 'left-6 right-6' : 'right-6 left-6'} bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg`}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                    <Scale className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-gray-900">{t('nav.lawyers')}</div>
                    <div className="text-xs text-gray-500">{t('home.heroTitleHighlight')}</div>
                  </div>
                </div>
              </div>
              {/* Floating cards animation */}
              <motion.div 
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className={`absolute top-12 ${dir === 'rtl' ? 'left-6 right-6' : 'right-6 left-6'} bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-lg`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <Users className="h-7 w-7 text-emerald-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-bold text-gray-900">{t('home.stats.lawyers')}</div>
                    <div className="text-xs text-emerald-600"> Cairo, Egypt</div>
                  </div>
                </div>
              </motion.div>
            </div>
            {/* Phone home indicator */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-24 h-1.5 bg-gray-600 rounded-full" />
          </div>
          {/* Phone glow effect */}
          <div className="absolute -inset-6 bg-emerald-500/20 rounded-[4rem] blur-3xl -z-10" />
        </Float>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <ScaleIn>
              <Badge className="bg-emerald-100 text-emerald-800 text-sm px-4 py-2 hover:scale-105 transition-transform">
                {t('home.subtitle')}
              </Badge>
            </ScaleIn>
            
            <FadeIn delay={0.1} direction="up">
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
                {t('home.heroTitle')}
                <span className="gradient-text"> {t('home.heroTitleHighlight')}</span>
                <br />{t('home.heroTitleEnd')}
              </h1>
            </FadeIn>
            
            <FadeIn delay={0.2} direction="up">
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                {t('home.heroDescription')}
              </p>
            </FadeIn>
            
            <FadeIn delay={0.3} direction="up" className="flex flex-col sm:flex-row gap-4 justify-center">
              <BounceOnHover>
                <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-lg px-8 py-6 glow-effect" asChild>
                  <Link href="/register">
                    <Users className={dir === 'rtl' ? "ml-2 h-5 w-5" : "mr-2 h-5 w-5"} />
                    {t('home.registerAsLawyer')}
                  </Link>
                </Button>
              </BounceOnHover>
              <BounceOnHover>
                <Button size="lg" variant="outline" className="text-lg px-8 py-6 hover:bg-emerald-50 transition-colors" asChild>
                  <Link href="/tasks">
                    <FileText className={dir === 'rtl' ? "ml-2 h-5 w-5" : "mr-2 h-5 w-5"} />
                    {t('home.browseTasks')}
                  </Link>
                </Button>
              </BounceOnHover>
            </FadeIn>
            
            <StaggerContainer delayBetween={0.2} className="flex items-center justify-center gap-8 pt-8">
              <StaggerItem>
                <div className="text-center group cursor-pointer">
                  <div className="text-3xl font-bold text-emerald-600 group-hover:scale-110 transition-transform">500+</div>
                  <div className="text-gray-600">{t('home.stats.lawyers')}</div>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="text-center group cursor-pointer">
                  <div className="text-3xl font-bold text-emerald-600 group-hover:scale-110 transition-transform">2000+</div>
                  <div className="text-gray-600">{t('home.stats.tasks')}</div>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="text-center group cursor-pointer">
                  <div className="text-3xl font-bold text-emerald-600 group-hover:scale-110 transition-transform">27</div>
                  <div className="text-gray-600">{t('home.stats.governorates')}</div>
                </div>
              </StaggerItem>
            </StaggerContainer>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <FadeIn direction="up" className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t('home.features.title')}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {t('home.features.subtitle')}
            </p>
          </FadeIn>
          
          <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <StaggerItem>
              <AnimatedCard className="card-lift">
                <Card className="border-2 hover:border-emerald-300 transition-colors h-full">
                  <CardHeader>
                    <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <MapPin className="h-6 w-6 text-emerald-600" />
                    </div>
                    <CardTitle>{t('home.features.location.title')}</CardTitle>
                    <CardDescription>{t('home.features.location.description')}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {t('home.features.location.detail')}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard delay={0.1} className="card-lift">
                <Card className="border-2 hover:border-blue-300 transition-colors h-full">
                  <CardHeader>
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <FileText className="h-6 w-6 text-blue-600" />
                    </div>
                    <CardTitle>{t('home.features.taskType.title')}</CardTitle>
                    <CardDescription>{t('home.features.taskType.description')}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {t('home.features.taskType.detail')}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard delay={0.2} className="card-lift">
                <Card className="border-2 hover:border-orange-300 transition-colors h-full">
                  <CardHeader>
                    <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Clock className="h-6 w-6 text-orange-600" />
                    </div>
                    <CardTitle>{t('home.features.deadline.title')}</CardTitle>
                    <CardDescription>{t('home.features.deadline.description')}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {t('home.features.deadline.detail')}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard delay={0.3} className="card-lift">
                <Card className="border-2 hover:border-purple-300 transition-colors h-full">
                  <CardHeader>
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <FileText className="h-6 w-6 text-purple-600" />
                    </div>
                    <CardTitle>{t('home.features.documents.title')}</CardTitle>
                    <CardDescription>{t('home.features.documents.description')}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {t('home.features.documents.detail')}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard delay={0.4} className="card-lift">
                <Card className="border-2 hover:border-green-300 transition-colors h-full">
                  <CardHeader>
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Star className="h-6 w-6 text-green-600" />
                    </div>
                    <CardTitle>{t('home.features.budget.title')}</CardTitle>
                    <CardDescription>{t('home.features.budget.description')}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {t('home.features.budget.detail')}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard delay={0.5} className="card-lift">
                <Card className="border-2 hover:border-red-300 transition-colors h-full">
                  <CardHeader>
                    <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <CheckCircle className="h-6 w-6 text-red-600" />
                    </div>
                    <CardTitle>{t('home.features.delivery.title')}</CardTitle>
                    <CardDescription>{t('home.features.delivery.description')}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {t('home.features.delivery.detail')}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-gray-50/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <FadeIn direction="up" className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t('home.howItWorks.title')}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {t('home.howItWorks.subtitle')}
            </p>
          </FadeIn>
          
          <div className="max-w-4xl mx-auto space-y-6">
            <StaggerContainer className="space-y-6">
              <StaggerItem>
                <div className={`flex gap-4 items-start group mb-4 ${dir === 'rtl' ? '' : 'flex-row-reverse'}`}>
                  <div className="flex-shrink-0 w-14 h-14 bg-emerald-600 text-white rounded-2xl flex items-center justify-center text-xl font-bold shadow-lg group-hover:scale-110 transition-transform">
                    1
                  </div>
                  <div className="flex-1 bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition-shadow">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{t('home.howItWorks.step1.title')}</h3>
                    <p className="text-gray-600">
                      {t('home.howItWorks.step1.description')}
                    </p>
                  </div>
                </div>
              </StaggerItem>
              
              <StaggerItem>
                <div className={`flex gap-4 items-start group mb-4 ${dir === 'rtl' ? '' : 'flex-row-reverse'}`}>
                  <div className="flex-shrink-0 w-14 h-14 bg-emerald-600 text-white rounded-2xl flex items-center justify-center text-xl font-bold shadow-lg group-hover:scale-110 transition-transform">
                    2
                  </div>
                  <div className="flex-1 bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition-shadow">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{t('home.howItWorks.step2.title')}</h3>
                    <p className="text-gray-600">
                      {t('home.howItWorks.step2.description')}
                    </p>
                  </div>
                </div>
              </StaggerItem>
              
              <StaggerItem>
                <div className={`flex gap-4 items-start group mb-4 ${dir === 'rtl' ? '' : 'flex-row-reverse'}`}>
                  <div className="flex-shrink-0 w-14 h-14 bg-emerald-600 text-white rounded-2xl flex items-center justify-center text-xl font-bold shadow-lg group-hover:scale-110 transition-transform">
                    3
                  </div>
                  <div className="flex-1 bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition-shadow">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{t('home.howItWorks.step3.title')}</h3>
                    <p className="text-gray-600">
                      {t('home.howItWorks.step3.description')}
                    </p>
                  </div>
                </div>
              </StaggerItem>
              
              <StaggerItem>
                <div className={`flex gap-4 items-start group mb-4 ${dir === 'rtl' ? '' : 'flex-row-reverse'}`}>
                  <div className="flex-shrink-0 w-14 h-14 bg-emerald-600 text-white rounded-2xl flex items-center justify-center text-xl font-bold shadow-lg group-hover:scale-110 transition-transform">
                    4
                  </div>
                  <div className="flex-1 bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition-shadow">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{t('home.howItWorks.step4.title')}</h3>
                    <p className="text-gray-600">
                      {t('home.howItWorks.step4.description')}
                    </p>
                  </div>
                </div>
              </StaggerItem>
              
              <StaggerItem>
                <div className={`flex gap-4 items-start group mb-4 ${dir === 'rtl' ? '' : 'flex-row-reverse'}`}>
                  <div className="flex-shrink-0 w-14 h-14 bg-emerald-600 text-white rounded-2xl flex items-center justify-center text-xl font-bold shadow-lg group-hover:scale-110 transition-transform">
                    5
                  </div>
                  <div className="flex-1 bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition-shadow">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{t('home.howItWorks.step5.title')}</h3>
                    <p className="text-gray-600">
                      {t('home.howItWorks.step5.description')}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            </StaggerContainer>
          </div>
        </div>
      </section>

      {/* Trust & Safety Section */}
      <section id="trust" className="py-20 bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <FadeIn direction="up" className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t('home.trust.title')}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {t('home.trust.subtitle')}
            </p>
          </FadeIn>
          
          <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StaggerItem>
              <AnimatedCard>
                <Card className="text-center hover:shadow-xl transition-all card-lift h-full">
                  <CardHeader>
                    <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                      <ShieldCheck className="h-8 w-8 text-emerald-600" />
                    </div>
                    <CardTitle>{t('home.trust.lawyerVerification.title')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {t('home.trust.lawyerVerification.description')}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard delay={0.1}>
                <Card className="text-center hover:shadow-xl transition-all card-lift h-full">
                  <CardHeader>
                    <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                      <Star className="h-8 w-8 text-blue-600" />
                    </div>
                    <CardTitle>{t('home.trust.rating.title')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {t('home.trust.rating.description')}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard delay={0.2}>
                <Card className="text-center hover:shadow-xl transition-all card-lift h-full">
                  <CardHeader>
                    <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                      <Zap className="h-8 w-8 text-orange-600" />
                    </div>
                    <CardTitle>{t('home.trust.badges.title')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {t('home.trust.badges.description')}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard delay={0.3}>
                <Card className="text-center hover:shadow-xl transition-all card-lift h-full">
                  <CardHeader>
                    <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                      <MessageSquare className="h-8 w-8 text-red-600" />
                    </div>
                    <CardTitle>{t('home.trust.reports.title')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {t('home.trust.reports.description')}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </section>

      {/* Lawyer Features Section */}
      <section className="py-20 bg-gray-50/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <FadeIn direction="up" className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t('home.lawyerFeatures.title')}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {t('home.lawyerFeatures.subtitle')}
            </p>
          </FadeIn>
          
          <StaggerContainer className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <StaggerItem>
              <AnimatedCard>
                <Card className="hover:shadow-xl transition-all card-lift">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-emerald-600" />
                      {t('home.lawyerFeatures.courts.title')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {t('home.lawyerFeatures.courts.description')}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard delay={0.1}>
                <Card className="hover:shadow-xl transition-all card-lift">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-emerald-600" />
                      {t('home.lawyerFeatures.services.title')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {t('home.lawyerFeatures.services.description')}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard delay={0.2}>
                <Card className="hover:shadow-xl transition-all card-lift">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-emerald-600" />
                      {t('home.lawyerFeatures.reviews.title')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {t('home.lawyerFeatures.reviews.description')}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard delay={0.3}>
                <Card className="hover:shadow-xl transition-all card-lift">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-emerald-600" />
                      {t('home.lawyerFeatures.availability.title')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {t('home.lawyerFeatures.availability.description')}
                    </p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative overflow-hidden">
        {/* Animated gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700" />
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-10 left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-10 right-10 w-60 h-60 bg-white/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <FadeIn direction="up">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              {t('home.cta.title')}
            </h2>
          </FadeIn>
          <FadeIn delay={0.1} direction="up">
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              {t('home.cta.description')}
            </p>
          </FadeIn>
          <FadeIn delay={0.2} direction="up" className="flex flex-col sm:flex-row gap-4 justify-center">
            <BounceOnHover>
              <Button size="lg" className="bg-white text-emerald-600 hover:bg-gray-100 text-lg px-8 py-6 shadow-xl" asChild>
                <Link href="/register">
                  <Users className={dir === 'rtl' ? "ml-2 h-5 w-5" : "mr-2 h-5 w-5"} />
                  {t('home.registerAsLawyer')}
                </Link>
              </Button>
            </BounceOnHover>
            <BounceOnHover>
              <Button size="lg" variant="outline" className="bg-transparent text-white border-white hover:bg-white/10 text-lg px-8 py-6" asChild>
                <Link href="/tasks">
                  <Zap className={dir === 'rtl' ? "ml-2 h-5 w-5" : "mr-2 h-5 w-5"} />
                  {t('home.browseTasks')}
                </Link>
              </Button>
            </BounceOnHover>
          </FadeIn>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-auto">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <FadeIn direction="up" className="delay-0">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Scale className="h-8 w-8 text-emerald-400" />
                  <span className="text-xl font-bold">{t('home.title')}</span>
                </div>
                <p className="text-gray-400">
                  {t('home.footer.description')}
                </p>
              </div>
            </FadeIn>
            <FadeIn direction="up" className="delay-1">
              <div>
                <h3 className="font-bold mb-4">{t('home.footer.quickLinks')}</h3>
                <ul className="space-y-2 text-gray-400">
                  <li><Link href="/" className="hover:text-white transition-colors">{t('nav.home')}</Link></li>
                  <li><Link href="/tasks" className="hover:text-white transition-colors">{t('nav.tasks')}</Link></li>
                  <li><Link href="/lawyers" className="hover:text-white transition-colors">{t('nav.lawyers')}</Link></li>
                  <li><Link href="/library" className="hover:text-white transition-colors">{t('nav.library')}</Link></li>
                </ul>
              </div>
            </FadeIn>
            <FadeIn direction="up" className="delay-2">
              <div>
                <h3 className="font-bold mb-4">{t('home.footer.support')}</h3>
                <ul className="space-y-2 text-gray-400">
                  <li><a href="#" className="hover:text-white transition-colors">{t('home.footer.helpCenter')}</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">{t('home.footer.terms')}</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">{t('home.footer.privacy')}</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">{t('home.footer.contactUs')}</a></li>
                </ul>
              </div>
            </FadeIn>
            <FadeIn direction="up" className="delay-3">
              <div>
                <h3 className="font-bold mb-4">{t('home.footer.contact')}</h3>
                <ul className="space-y-2 text-gray-400">
                  <li>info@lawyers-network.eg</li>
                  <li>+20 123 456 7890</li>
                </ul>
              </div>
            </FadeIn>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>© 2025 {t('home.title')}. {t('home.footer.copyright')}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

