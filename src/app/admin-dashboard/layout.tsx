'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  MapPin, 
  BookOpen, 
  Settings, 
  ShieldCheck,
  Bell,
  LogOut,
  Scale,
  TrendingUp,
  Star
} from 'lucide-react'

const navigation = [
  { name: 'الرئيسية', href: '/admin-dashboard', icon: LayoutDashboard },
  { name: 'المحامين', href: '/admin-dashboard/lawyers', icon: Users },
  { name: 'المهام', href: '/admin-dashboard/tasks', icon: FileText },
  { name: 'المستخدمين', href: '/admin-dashboard/users', icon: ShieldCheck },
  { name: 'المواقع', href: '/admin-dashboard/locations', icon: MapPin },
  { name: 'المكتبة', href: '/admin-dashboard/library', icon: BookOpen },
  { name: 'الإعدادات', href: '/admin-dashboard/settings', icon: Settings },
]

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [isLoading, setIsLoading] = useState(true)
  const [pendingCount, setPendingCount] = useState(0)

  // Check if this is the login page
  const isLoginPage = pathname === '/admin-dashboard/login'

  useEffect(() => {
    // Only check auth and fetch pending count if not on login page
    if (!isLoginPage) {
      checkAuth()
      fetchPendingCount()
    } else {
      setIsLoading(false)
    }
  }, [isLoginPage])

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/admin/verify')
      if (!response.ok) {
        router.push('/admin-dashboard/login')
      }
    } catch (error) {
      router.push('/admin-dashboard/login')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchPendingCount = async () => {
    try {
      const response = await fetch('/api/admin/stats')
      const data = await response.json()
      if (data.stats) {
        setPendingCount(data.stats.pendingLawyers || 0)
      }
    } catch (error) {
      console.error('Error fetching pending count:', error)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' })
      router.push('/admin-dashboard/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  // Don't show sidebar on login page
  if (isLoginPage) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-gray-100 flex" dir="rtl">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white fixed right-0 top-0 h-screen overflow-y-auto flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <Link href="/admin-dashboard" className="flex items-center gap-3">
            <Scale className="h-8 w-8 text-emerald-400" />
            <div>
              <h1 className="font-bold text-lg">لوحة التحكم</h1>
              <p className="text-xs text-gray-400">شبكة المحاميين</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href || 
                (item.href !== '/admin-dashboard' && pathname.startsWith(item.href))
              
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                      isActive 
                        ? 'bg-emerald-600 text-white' 
                        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.name}</span>
                    {item.name === 'المحامين' && pendingCount > 0 && (
                      <span className="mr-auto bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        {pendingCount}
                      </span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-800">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-gray-300 hover:bg-red-600 hover:text-white transition-colors"
          >
            <LogOut className="h-5 w-5" />
            <span>خروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 mr-64 p-8 overflow-auto">
        {children}
      </main>
    </div>
  )
}


