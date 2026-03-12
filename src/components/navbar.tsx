'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Scale, FileText, User, LogOut, Loader2, Menu, X, Plus } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { useLanguageStore } from '@/stores/language-store'
import { LanguageSwitcher } from '@/components/language-switcher'
import { NotificationsDropdown } from '@/components/notifications-dropdown'
import { FadeIn } from '@/components/animations'

interface NavbarProps {
  showTasksLink?: boolean
  showProfileLink?: boolean
  showCreateTask?: boolean
}

export function Navbar({ showTasksLink = true, showProfileLink = true, showCreateTask = false }: NavbarProps) {
  const router = useRouter()
  const { user, fetchUser, logout } = useAuthStore()
  const { t, dir } = useLanguageStore()
  const [isLoading, setIsLoading] = useState(true)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    fetchUser().finally(() => setIsLoading(false))
  }, [fetchUser])

  const handleLogout = async () => {
    await logout()
    router.push('/')
    router.refresh()
  }

  return (
    <header className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <FadeIn direction={dir === 'rtl' ? 'left' : 'right'} className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2 group">
              <Scale className="h-8 w-8 text-emerald-600 group-hover:scale-110 transition-transform" />
              <span className="text-xl font-bold text-gray-900">{t('home.title')}</span>
            </Link>
          </FadeIn>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-3">
            <LanguageSwitcher />
            
            {!isLoading && user && (
              <>
                <NotificationsDropdown />
                {showCreateTask && (
                  <Link href="/tasks/new">
                    <Button className="bg-emerald-600 hover:bg-emerald-700">
                      <Plus className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                      {t('tasks.createNew')}
                    </Button>
                  </Link>
                )}
                {showTasksLink && (
                  <Link href="/tasks">
                    <Button variant="ghost" className="hover:bg-emerald-50 transition-colors">
                      <FileText className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                      {t('nav.tasks')}
                    </Button>
                  </Link>
                )}
                {showProfileLink && (
                  <Link href="/profile">
                    <Button variant="ghost" className="hover:bg-emerald-50 transition-colors">
                      <User className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                      {t('nav.profile')}
                    </Button>
                  </Link>
                )}
                <Button 
                  variant="ghost" 
                  onClick={handleLogout}
                  className="hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                  <LogOut className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                  {t('nav.logout')}
                </Button>
                <Link href="/profile">
                  <div className="flex items-center gap-2 bg-emerald-100 px-3 py-1.5 rounded-full cursor-pointer hover:bg-emerald-200 transition-colors">
                    <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">
                        {user.name?.charAt(0) || 'U'}
                      </span>
                    </div>
                    <span className="text-emerald-700 font-medium text-sm">{user.name}</span>
                  </div>
                </Link>
              </>
            )}

            {!isLoading && !user && (
              <>
                <Button variant="ghost" asChild className="hover:bg-emerald-50 transition-colors">
                  <Link href="/login">{t('nav.login')}</Link>
                </Button>
                <Button className="bg-emerald-600 hover:bg-emerald-700 btn-shine glow-effect transition-all" asChild>
                  <Link href="/register">{t('nav.register')}</Link>
                </Button>
              </>
            )}

            {isLoading && (
              <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t mt-4">
            <div className="flex flex-col gap-2">
              <LanguageSwitcher />
              
              {!isLoading && user && (
                <>
                  {showCreateTask && (
                    <Link href="/tasks/new">
                      <Button className="w-full bg-emerald-600 hover:bg-emerald-700">
                        <Plus className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                        {t('tasks.createNew')}
                      </Button>
                    </Link>
                  )}
                  {showTasksLink && (
                    <Link href="/tasks">
                      <Button variant="ghost" className="w-full justify-start">
                        <FileText className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                        {t('nav.tasks')}
                      </Button>
                    </Link>
                  )}
                  {showProfileLink && (
                    <Link href="/profile">
                      <Button variant="ghost" className="w-full justify-start">
                        <User className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                        {t('nav.profile')}
                      </Button>
                    </Link>
                  )}
                  <Button 
                    variant="ghost" 
                    onClick={handleLogout}
                    className="w-full justify-start hover:bg-red-50 hover:text-red-600"
                  >
                    <LogOut className={dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
                    {t('nav.logout')}
                  </Button>
                  <Link href="/profile">
                    <div className="flex items-center gap-2 bg-emerald-100 px-3 py-2 rounded-full">
                      <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-bold">
                          {user.name?.charAt(0) || 'U'}
                        </span>
                      </div>
                      <span className="text-emerald-700 font-medium text-sm">{user.name}</span>
                    </div>
                  </Link>
                </>
              )}

              {!isLoading && !user && (
                <>
                  <Button variant="ghost" asChild className="w-full justify-start">
                    <Link href="/login">{t('nav.login')}</Link>
                  </Button>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700" asChild>
                    <Link href="/register">{t('nav.register')}</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}

