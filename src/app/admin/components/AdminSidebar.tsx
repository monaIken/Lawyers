'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  MapPin, 
  BookOpen, 
  Settings, 
  ShieldCheck,
  TrendingUp,
  Scale,
  Bell
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'المحامين', href: '/admin/lawyers', icon: Users },
  { name: 'المهام', href: '/admin/tasks', icon: FileText },
  { name: 'المواقع', href: '/admin/locations', icon: MapPin },
  { name: 'المستخدمين', href: '/admin/users', icon: ShieldCheck, showBadge: true },
  { name: 'المكتبة', href: '/admin/library', icon: BookOpen },
  { name: 'الإحصائيات', href: '/admin/analytics', icon: TrendingUp },
  { name: 'الإعدادات', href: '/admin/settings', icon: Settings },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const [pendingCount, setPendingCount] = useState(0)

  useEffect(() => {
    fetchPendingCount()
  }, [])

  const fetchPendingCount = async () => {
    try {
      const response = await fetch('/api/admin/users/all')
      const data = await response.json()
      if (response.ok) {
        const pending = data.users?.filter((u: any) => u.lawyer?.verificationStatus === 'pending').length || 0
        setPendingCount(pending)
      }
    } catch (error) {
      console.error('Error fetching pending count:', error)
    }
  }

  return (
    <div className="w-64 bg-gray-900 text-white min-h-screen fixed right-0 top-0 z-50">
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <Scale className="h-8 w-8 text-emerald-400" />
          <div>
            <h1 className="font-bold text-lg">لوحة التحكم</h1>
            <p className="text-xs text-gray-400">شبكة المحاميين المصريين</p>
          </div>
        </div>
      </div>

      <nav className="p-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            const showBadge = item.showBadge && pendingCount > 0
            
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors relative',
                    isActive 
                      ? 'bg-emerald-600 text-white' 
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.name}</span>
                  {showBadge && (
                    <span className="absolute left-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {pendingCount}
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Pending Requests Banner */}
      {pendingCount > 0 && (
        <div className="absolute bottom-4 left-4 right-4">
          <Link
            href="/admin/users"
            className="flex items-center gap-2 bg-yellow-500/20 border border-yellow-500/50 text-yellow-400 px-4 py-3 rounded-lg hover:bg-yellow-500/30 transition-colors"
          >
            <Bell className="h-5 w-5" />
            <div className="flex-1">
              <p className="text-sm font-medium">طلبات توثيق</p>
              <p className="text-xs opacity-75">{pendingCount} طلب معلقة</p>
            </div>
          </Link>
        </div>
      )}
    </div>
  )
}

