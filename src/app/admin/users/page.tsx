'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Users, 
  Loader2, 
  Search,
  ShieldCheck,
  Clock,
  AlertCircle,
  Mail,
  Calendar,
  CheckCircle,
  XCircle,
  MoreVertical
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { FadeIn, StaggerContainer, StaggerItem, AnimatedCard, ScaleIn } from '@/components/animations'

export default function AdminUsersPage() {
  const { toast } = useToast()
  
  const [isLoading, setIsLoading] = useState(true)
  const [users, setUsers] = useState<any[]>([])
  const [filteredUsers, setFilteredUsers] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    fetchUsers()
  }, [])

  useEffect(() => {
    filterUsers()
  }, [users, searchQuery])

  const fetchUsers = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/admin/users/all')
      const data = await response.json()
      
      if (response.ok) {
        setUsers(data.users)
      }
    } catch (error) {
      console.error('Fetch users error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filterUsers = () => {
    let filtered = [...users]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(u => 
        u.name?.toLowerCase().includes(query) ||
        u.email?.toLowerCase().includes(query) ||
        u.phone?.toLowerCase().includes(query)
      )
    }

    setFilteredUsers(filtered)
  }

  const handleApproveUser = async (userId: string) => {
    setActionLoading(userId)
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approve' })
      })
      
      const data = await response.json()
      
      if (response.ok) {
        toast({
          title: 'تم التوثيق',
          description: 'تم توثيق المحامي بنجاح',
        })
        fetchUsers()
      } else {
        toast({
          title: 'خطأ',
          description: data.error || 'فشل توثيق المحامي',
          variant: 'destructive',
        })
      }
    } catch (error) {
      toast({
        title: 'خطأ',
        description: 'حدث خطأ أثناء توثيق المحامي',
        variant: 'destructive',
      })
    } finally {
      setActionLoading(null)
    }
  }

  const handleRejectUser = async (userId: string) => {
    setActionLoading(userId)
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reject' })
      })
      
      const data = await response.json()
      
      if (response.ok) {
        toast({
          title: 'تم الرفض',
          description: 'تم رفض طلب التوثيق',
        })
        fetchUsers()
      } else {
        toast({
          title: 'خطأ',
          description: data.error || 'فشل رفض الطلب',
          variant: 'destructive',
        })
      }
    } catch (error) {
      toast({
        title: 'خطأ',
        description: 'حدث خطأ أثناء رفض الطلب',
        variant: 'destructive',
      })
    } finally {
      setActionLoading(null)
    }
  }

  const getVerificationBadge = (lawyer: any) => {
    if (!lawyer) return null
    
    if (lawyer.isVerified) {
      return <Badge className="bg-emerald-100 text-emerald-800">موثق</Badge>
    }
    
    if (lawyer.verificationStatus === 'pending') {
      return <Badge className="bg-yellow-100 text-yellow-800">معلق</Badge>
    }
    
    if (lawyer.verificationStatus === 'rejected') {
      return <Badge className="bg-red-100 text-red-800">مرفوض</Badge>
    }
    
    return <Badge className="bg-gray-100 text-gray-800">غير موثق</Badge>
  }

  const getUserRoleBadge = (role: string) => {
    if (role === 'admin') {
      return <Badge className="bg-purple-600">مسؤول</Badge>
    }
    return <Badge className="bg-emerald-600">محامي</Badge>
  }

  // Stats
  const pendingUsers = users.filter(u => u.lawyer?.verificationStatus === 'pending')
  const approvedUsers = users.filter(u => u.lawyer?.isVerified)
  const rejectedUsers = users.filter(u => u.lawyer?.verificationStatus === 'rejected')

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 min-h-screen animated-bg" dir="rtl">
      {/* Header */}
      <FadeIn direction="up">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">إدارة المستخدمين</h1>
          <p className="text-gray-600">إدارة جميع المستخدمين في المنصة والتحقق من المحامين</p>
        </div>
      </FadeIn>

      {/* Stats */}
      <StaggerContainer className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StaggerItem>
          <ScaleIn>
            <Card className={`${pendingUsers.length > 0 ? 'border-yellow-400 bg-yellow-50' : ''} card-lift`}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  طلبات معلقة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-yellow-600">{pendingUsers.length}</div>
              </CardContent>
            </Card>
          </ScaleIn>
        </StaggerItem>

        <StaggerItem>
          <ScaleIn delay={0.1}>
            <Card className="card-lift">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  إجمالي المستخدمين
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{users.length}</div>
              </CardContent>
            </Card>
          </ScaleIn>
        </StaggerItem>

        <StaggerItem>
          <ScaleIn delay={0.2}>
            <Card className="card-lift">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  المحاميين الموثقين
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-emerald-600">{approvedUsers.length}</div>
              </CardContent>
            </Card>
          </ScaleIn>
        </StaggerItem>

        <StaggerItem>
          <ScaleIn delay={0.3}>
            <Card className="card-lift">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <XCircle className="h-4 w-4" />
                  المرفوضين
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-600">{rejectedUsers.length}</div>
              </CardContent>
            </Card>
          </ScaleIn>
        </StaggerItem>
      </StaggerContainer>

      {/* Search */}
      <FadeIn direction="up" delay={0.2} className="mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="relative max-w-md">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="ابحث بالاسم، البريد الإلكتروني..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10 focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>
          </CardContent>
        </Card>
      </FadeIn>

      {/* Users List */}
      {filteredUsers.length === 0 ? (
        <FadeIn direction="up">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <AlertCircle className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-gray-600 text-lg">لا توجد مستخدمين</p>
            </CardContent>
          </Card>
        </FadeIn>
      ) : (
        <StaggerContainer staggerDelay={0.05} className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredUsers.map((user) => (
            <StaggerItem key={user.id}>
              <AnimatedCard>
                <Card className={`hover:shadow-xl transition-all card-lift ${user.lawyer?.verificationStatus === 'pending' ? 'border-yellow-300' : ''}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-bold">{user.name || 'غير محدد'}</h3>
                          {getUserRoleBadge(user.role)}
                        </div>
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center gap-2 text-gray-600">
                            <Mail className="h-4 w-4" />
                            <span className="truncate">{user.email}</span>
                          </div>
                          {user.phone && (
                            <div className="flex items-center gap-2 text-gray-600">
                              <ShieldCheck className="h-4 w-4" />
                              <span>{user.phone}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-gray-500">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(user.createdAt).toLocaleDateString('ar-EG')}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Actions Dropdown for Lawyers */}
                      {user.role === 'lawyer' && user.lawyer && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {user.lawyer.verificationStatus === 'pending' && (
                              <>
                                <DropdownMenuItem 
                                  className="text-green-600 cursor-pointer"
                                  onClick={() => handleApproveUser(user.id)}
                                  disabled={actionLoading === user.id}
                                >
                                  {actionLoading === user.id ? (
                                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                                  ) : (
                                    <CheckCircle className="ml-2 h-4 w-4" />
                                  )}
                                  توثيق المحامي
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="text-red-600 cursor-pointer"
                                  onClick={() => handleRejectUser(user.id)}
                                  disabled={actionLoading === user.id}
                                >
                                  {actionLoading === user.id ? (
                                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                                  ) : (
                                    <XCircle className="ml-2 h-4 w-4" />
                                  )}
                                  رفض الطلب
                                </DropdownMenuItem>
                              </>
                            )}
                            {user.lawyer.isVerified && (
                              <DropdownMenuItem 
                                className="text-orange-600 cursor-pointer"
                                onClick={() => handleRejectUser(user.id)}
                                disabled={actionLoading === user.id}
                              >
                                {actionLoading === user.id ? (
                                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                                ) : (
                                  <XCircle className="ml-2 h-4 w-4" />
                                )}
                                إلغاء التوثيق
                              </DropdownMenuItem>
                            )}
                            {user.lawyer.verificationStatus === 'rejected' && (
                              <DropdownMenuItem 
                                className="text-green-600 cursor-pointer"
                                onClick={() => handleApproveUser(user.id)}
                                disabled={actionLoading === user.id}
                              >
                                {actionLoading === user.id ? (
                                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                                ) : (
                                  <CheckCircle className="ml-2 h-4 w-4" />
                                )}
                                توثيق المحامي
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>

                    {user.lawyer && (
                      <div className="pt-4 border-t">
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-gray-500">رقم القيد</span>
                          <span className="font-medium">{user.lawyer.syndicateCardNumber}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-gray-500">الصفة المهنية</span>
                          <span className="font-medium">{user.lawyer.professionalTitle || '-'}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500">الحالة</span>
                          {getVerificationBadge(user.lawyer)}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </AnimatedCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}
    </div>
  )
}

