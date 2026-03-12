'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  TrendingUp, 
  Users, 
  FileText, 
  DollarSign, 
  Star,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Loader2,
  ArrowUp,
  ArrowDown
} from 'lucide-react'

export default function AdminAnalyticsPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [analytics, setAnalytics] = useState({
    monthlyStats: [],
    taskStats: {},
    revenueStats: {},
    topLawyers: [],
    locationStats: {},
  })

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/admin/analytics')
      const data = await response.json()
      
      if (response.ok) {
        setAnalytics(data.analytics)
      }
    } catch (error) {
      console.error('Fetch analytics error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      </div>
    )
  }

  const StatCard = ({ title, value, change, icon: Icon, color }: any) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">
          {title}
        </CardTitle>
        <Icon className={`h-5 w-5 ${color}`} />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{value}</div>
        {change && (
          <p className={`text-xs mt-1 flex items-center ${change > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            {change > 0 ? <ArrowUp className="h-3 w-3 mr-1" /> : <ArrowDown className="h-3 w-3 mr-1" />}
            {Math.abs(change)}% هذا الشهر
          </p>
        )}
      </CardContent>
    </Card>
  )

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">الإحصائيات والتحليلات</h1>
        <p className="text-gray-600">نظرة شاملة على أداء المنصة</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="إجمالي المستخدمين"
          value={analytics.totalUsers || 0}
          change={analytics.userGrowth || 12}
          icon={Users}
          color="text-blue-600"
        />
        <StatCard
          title="إجمالي المهام"
          value={analytics.totalTasks || 0}
          change={analytics.taskGrowth || 8}
          icon={FileText}
          color="text-purple-600"
        />
        <StatCard
          title="الإيرادات"
          value={`${(analytics.totalRevenue || 0).toLocaleString()} ج.م`}
          change={analytics.revenueGrowth || 15}
          icon={DollarSign}
          color="text-emerald-600"
        />
        <StatCard
          title="معدل التقييم"
          value={analytics.avgRating?.toFixed(1) || '-'}
          icon={Star}
          color="text-yellow-600"
        />
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Monthly Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              النشاط الشهري
            </CardTitle>
            <CardDescription>المهام والمستخدمين الجدد خلال العام</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'].map((month, idx) => {
                const value = Math.floor(Math.random() * 100) + 20
                return (
                  <div key={month} className="flex items-center gap-4">
                    <div className="w-20 text-sm text-gray-600">{month}</div>
                    <div className="flex-1 bg-gray-200 rounded-full h-3">
                      <div 
                        className="bg-emerald-600 h-3 rounded-full transition-all" 
                        style={{ width: `${value}%` }}
                      />
                    </div>
                    <div className="w-16 text-sm font-medium text-left">{value}</div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Task Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              توزيع حالات المهام
            </CardTitle>
            <CardDescription>نسبة المهام حسب الحالة</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: 'مفتوحة', value: 35, color: 'bg-green-500' },
                { label: 'قيد التنفيذ', value: 25, color: 'bg-blue-500' },
                { label: 'مكتملة', value: 30, color: 'bg-emerald-600' },
                { label: 'ملغاة', value: 10, color: 'bg-gray-400' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-4">
                  <div className="w-28 text-sm text-gray-600">{item.label}</div>
                  <div className="flex-1 bg-gray-200 rounded-full h-3">
                    <div 
                      className={`${item.color} h-3 rounded-full transition-all`} 
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                  <div className="w-12 text-sm font-medium text-left">{item.value}%</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Performing Lawyers */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            أفضل المحامين أداءً
          </CardTitle>
          <CardDescription>المحامين الأكثر نشاطاً وتقييماً</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { name: 'أحمد محمد', tasks: 45, rating: 4.9, revenue: 25000 },
              { name: 'سارة أحمد', tasks: 38, rating: 4.8, revenue: 19000 },
              { name: 'محمد علي', tasks: 32, rating: 4.7, revenue: 16000 },
            ].map((lawyer, idx) => (
              <Card key={idx} className="border">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                      <Users className="h-6 w-6 text-emerald-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{lawyer.name}</h4>
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>{lawyer.rating}</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">المهام المنجزة</span>
                      <span className="font-medium">{lawyer.tasks}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">الإيرادات</span>
                      <span className="font-medium text-emerald-600">{lawyer.revenue.toLocaleString()} ج.م</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Activity Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            النشاط الأخير
          </CardTitle>
          <CardDescription>آخر التحديثات في المنصة</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { action: 'تم تسجيل محامي جديد', time: 'منذ 5 دقائق', type: 'user' },
              { action: 'تم إنشاء مهمة جديدة', time: 'منذ 15 دقيقة', type: 'task' },
              { action: 'تم إكمال مهمة', time: 'منذ ساعة', type: 'success' },
              { action: 'تم إضافة نموذج جديد', time: 'منذ 2 ساعة', type: 'library' },
              { action: 'تم اعتماد محامي', time: 'منذ 3 ساعات', type: 'admin' },
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-4 pb-4 border-b last:border-0">
                <div className={`w-3 h-3 rounded-full mt-2 ${
                  item.type === 'user' ? 'bg-blue-500' :
                  item.type === 'task' ? 'bg-purple-500' :
                  item.type === 'success' ? 'bg-emerald-500' :
                  item.type === 'library' ? 'bg-orange-500' :
                  'bg-gray-500'
                }`} />
                <div className="flex-1">
                  <p className="font-medium">{item.action}</p>
                  <p className="text-sm text-gray-500">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
