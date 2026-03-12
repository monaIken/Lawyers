'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Users, 
  FileText, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Scale,
  MapPin,
  Star,
  DollarSign
} from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalLawyers: 0,
    pendingLawyers: 0,
    verifiedLawyers: 0,
    totalTasks: 0,
    openTasks: 0,
    inProgressTasks: 0,
    completedTasks: 0,
    totalGovernorates: 0,
    totalCities: 0,
    totalCourts: 0,
    totalReviews: 0,
    averageRating: 0,
    totalRevenue: 0,
  })

  const [recentTasks, setRecentTasks] = useState<any[]>([])
  const [recentLawyers, setRecentLawyers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Fetch stats
      const statsResponse = await fetch('/api/admin/stats')
      const statsData = await statsResponse.json()
      if (statsResponse.ok) {
        setStats(statsData.stats)
      }

      // Fetch recent tasks
      const tasksResponse = await fetch('/api/admin/recent-tasks')
      const tasksData = await tasksResponse.json()
      if (tasksResponse.ok) {
        setRecentTasks(tasksData.tasks)
      }

      // Fetch recent lawyers
      const lawyersResponse = await fetch('/api/admin/recent-lawyers')
      const lawyersData = await lawyersResponse.json()
      if (lawyersResponse.ok) {
        setRecentLawyers(lawyersData.lawyers)
      }
    } catch (error) {
      console.error('Fetch dashboard data error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">
          {title}
        </CardTitle>
        <Icon className={`h-5 w-5 ${color}`} />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{value}</div>
        {trend && (
          <p className="text-xs text-gray-500 mt-1">{trend}</p>
        )}
      </CardContent>
    </Card>
  )

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-emerald-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">جاري تحميل البيانات...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">لوحة التحكم</h1>
        <p className="text-gray-600">نظرة عامة على إحصائيات المنصة</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="إجمالي المستخدمين"
          value={stats.totalUsers}
          icon={Users}
          color="text-blue-600"
        />
        <StatCard
          title="إجمالي المحامين"
          value={stats.totalLawyers}
          icon={Scale}
          color="text-emerald-600"
        />
        <StatCard
          title="طلبات معلقة"
          value={stats.pendingLawyers}
          icon={Clock}
          color="text-orange-600"
          trend="تحتاج مراجعة"
        />
        <StatCard
          title="محامين موثقين"
          value={stats.verifiedLawyers}
          icon={CheckCircle}
          color="text-green-600"
        />
        <StatCard
          title="إجمالي المهام"
          value={stats.totalTasks}
          icon={FileText}
          color="text-purple-600"
        />
        <StatCard
          title="مهام مفتوحة"
          value={stats.openTasks}
          icon={AlertCircle}
          color="text-yellow-600"
        />
        <StatCard
          title="مهام قيد التنفيذ"
          value={stats.inProgressTasks}
          icon={Clock}
          color="text-blue-600"
        />
        <StatCard
          title="مهام مكتملة"
          value={stats.completedTasks}
          icon={CheckCircle}
          color="text-green-600"
          trend={`${((stats.completedTasks / stats.totalTasks) * 100).toFixed(0)}% معدل الإنجاز`}
        />
        <StatCard
          title="المحافظات"
          value={stats.totalGovernorates}
          icon={MapPin}
          color="text-red-600"
        />
        <StatCard
          title="المدن"
          value={stats.totalCities}
          icon={MapPin}
          color="text-pink-600"
        />
        <StatCard
          title="المحاكم"
          value={stats.totalCourts}
          icon={Scale}
          color="text-indigo-600"
        />
        <StatCard
          title="التقييم العام"
          value={stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '-'}
          icon={Star}
          color="text-yellow-600"
          trend={`${stats.totalReviews} تقييم`}
        />
      </div>

      {/* Revenue Card */}
      <Card className="mb-8 bg-gradient-to-r from-emerald-500 to-teal-600 text-white">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <DollarSign className="h-6 w-6" />
            الإيرادات التقديرية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold mb-2">{stats.totalRevenue.toLocaleString()} ج.م</div>
          <p className="text-emerald-100">إجمالي قيمة المهام المكتملة</p>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>أحدث المهام</CardTitle>
            <CardDescription>آخر 5 مهام تم إنشاؤها</CardDescription>
          </CardHeader>
          <CardContent>
            {recentTasks.length === 0 ? (
              <p className="text-gray-500 text-center py-4">لا توجد مهام</p>
            ) : (
              <div className="space-y-3">
                {recentTasks.map((task: any) => (
                  <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{task.title}</p>
                      <p className="text-sm text-gray-500">{task.city?.nameAr}</p>
                    </div>
                    <Badge className={
                      task.status === 'open' ? 'bg-green-100 text-green-800' :
                      task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                      task.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                      'bg-gray-100 text-gray-800'
                    }>
                      {task.status === 'open' ? 'مفتوحة' :
                       task.status === 'in_progress' ? 'قيد التنفيذ' :
                       task.status === 'completed' ? 'مكتملة' : task.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Lawyers */}
        <Card>
          <CardHeader>
            <CardTitle>أحدث المحامين</CardTitle>
            <CardDescription>آخر 5 تسجيلات محامين</CardDescription>
          </CardHeader>
          <CardContent>
            {recentLawyers.length === 0 ? (
              <p className="text-gray-500 text-center py-4">لا يوجد محامين</p>
            ) : (
              <div className="space-y-3">
                {recentLawyers.map((lawyer: any) => (
                  <div key={lawyer.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{lawyer.user.name}</p>
                      <p className="text-sm text-gray-500">{lawyer.syndicateCardNumber}</p>
                    </div>
                    {lawyer.isVerified ? (
                      <Badge className="bg-emerald-100 text-emerald-800">موثق</Badge>
                    ) : lawyer.verificationStatus === 'pending' ? (
                      <Badge className="bg-yellow-100 text-yellow-800">معلق</Badge>
                    ) : (
                      <Badge className="bg-red-100 text-red-800">مرفوض</Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
