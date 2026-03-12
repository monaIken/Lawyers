'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, FileText, Shield, AlertCircle, TrendingUp, MapPin, Star, DollarSign, BookOpen, Activity } from 'lucide-react'

interface Stats {
  totalUsers: number
  totalLawyers: number
  pendingLawyers: number
  verifiedLawyers: number
  totalTasks: number
  openTasks: number
  inProgressTasks: number
  completedTasks: number
  totalGovernorates: number
  totalCities: number
  totalCourts: number
  totalReviews: number
  averageRating: number
  totalRevenue: number
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/stats')
      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)
      }
    } catch (error) {
      console.error('Fetch stats error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">لوحة التحكم</h2>
        <p className="text-gray-600 mt-2">نظرة شاملة على إحصائيات المنصة</p>
      </div>

      {/* Stats Grid - Users & Lawyers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">إجمالي المستخدمين</CardTitle>
            <Users className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.totalUsers || 0}</div>
            <p className="text-xs text-gray-500 mt-1">مستخدم مسجل</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">المحامين</CardTitle>
            <Shield className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.totalLawyers || 0}</div>
            <p className="text-xs text-gray-500 mt-1">{stats?.verifiedLawyers || 0} موثق</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-orange-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">طلبات التوثيق</CardTitle>
            <AlertCircle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">{stats?.pendingLawyers || 0}</div>
            <p className="text-xs text-orange-600 mt-1">في انتظار المراجعة</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-green-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">التقييم العام</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {stats?.averageRating ? stats.averageRating.toFixed(1) : '0.0'}
            </div>
            <p className="text-xs text-gray-500 mt-1">{stats?.totalReviews || 0} تقييم</p>
          </CardContent>
        </Card>
      </div>

      {/* Stats Grid - Tasks */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">إجمالي المهام</CardTitle>
            <FileText className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.totalTasks || 0}</div>
            <p className="text-xs text-gray-500 mt-1">مهمة في النظام</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">مهام مفتوحة</CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{stats?.openTasks || 0}</div>
            <p className="text-xs text-blue-600 mt-1">في انتظار عروض</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-yellow-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">قيد التنفيذ</CardTitle>
            <TrendingUp className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">{stats?.inProgressTasks || 0}</div>
            <p className="text-xs text-yellow-600 mt-1">مهام جارية</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-green-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">مهام مكتملة</CardTitle>
            <Shield className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{stats?.completedTasks || 0}</div>
            <p className="text-xs text-green-600 mt-1">تم إنجازها بنجاح</p>
          </CardContent>
        </Card>
      </div>

      {/* Stats Grid - Locations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">المحافظات</CardTitle>
            <MapPin className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.totalGovernorates || 0}</div>
            <p className="text-xs text-gray-500 mt-1">محافظة مسجلة</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">المدن</CardTitle>
            <MapPin className="h-4 w-4 text-teal-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.totalCities || 0}</div>
            <p className="text-xs text-gray-500 mt-1">مدينة مسجلة</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">المحاكم</CardTitle>
            <BookOpen className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.totalCourts || 0}</div>
            <p className="text-xs text-gray-500 mt-1">محكمة مسجلة</p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue & Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="hover:shadow-lg transition-shadow border-emerald-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-emerald-600" />
              الإيرادات
            </CardTitle>
            <CardDescription>إجمالي قيمة المهام المكتملة</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-emerald-600">
              {stats?.totalRevenue ? stats.totalRevenue.toLocaleString('ar-EG') : 0} ج.م
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              إجراءات سريعة
            </CardTitle>
            <CardDescription>وصول سريع للوظائف الأكثر استخداماً</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Link 
                href="/admin-dashboard/lawyers" 
                className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-emerald-50 transition-colors"
              >
                <span className="font-medium">إدارة المحامين</span>
                {stats?.pendingLawyers && stats.pendingLawyers > 0 && (
                  <Badge variant="destructive" className="text-xs">{stats.pendingLawyers}</Badge>
                )}
                <Users className="h-4 w-4 text-gray-400" />
              </Link>
              <Link 
                href="/admin-dashboard/tasks" 
                className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-emerald-50 transition-colors"
              >
                <span className="font-medium">إدارة المهام</span>
                <FileText className="h-4 w-4 text-gray-400" />
              </Link>
              <Link 
                href="/admin-dashboard/users" 
                className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-emerald-50 transition-colors"
              >
                <span className="font-medium">إدارة المستخدمين</span>
                <Users className="h-4 w-4 text-gray-400" />
              </Link>
              <Link 
                href="/admin-dashboard/locations" 
                className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-emerald-50 transition-colors"
              >
                <span className="font-medium">إدارة المواقع</span>
                <MapPin className="h-4 w-4 text-gray-400" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


