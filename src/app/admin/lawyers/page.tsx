'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { 
  CheckCircle, 
  XCircle, 
  Loader2, 
  AlertCircle, 
  Search,
  Filter,
  User,
  Star,
  FileText,
  ShieldCheck,
  Clock,
  Ban
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export default function AdminLawyersPage() {
  const { toast } = useToast()
  
  const [isLoading, setIsLoading] = useState(true)
  const [lawyers, setLawyers] = useState<any[]>([])
  const [filteredLawyers, setFilteredLawyers] = useState<any[]>([])
  const [selectedTab, setSelectedTab] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isActionDialogOpen, setIsActionDialogOpen] = useState(false)
  const [selectedLawyer, setSelectedLawyer] = useState<any>(null)
  const [actionType, setActionType] = useState<'approve' | 'reject' | 'suspend' | 'activate'>('approve')
  const [rejectionReason, setRejectionReason] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [viewingLawyer, setViewingLawyer] = useState<any>(null)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)

  useEffect(() => {
    fetchLawyers()
  }, [])

  useEffect(() => {
    filterLawyers()
  }, [lawyers, selectedTab, searchQuery])

  const fetchLawyers = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/admin/lawyers/all')
      const data = await response.json()
      
      if (response.ok) {
        setLawyers(data.lawyers)
      }
    } catch (error) {
      console.error('Fetch lawyers error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filterLawyers = () => {
    let filtered = [...lawyers]

    // Filter by tab
    if (selectedTab === 'pending') {
      filtered = filtered.filter(l => l.verificationStatus === 'pending')
    } else if (selectedTab === 'verified') {
      filtered = filtered.filter(l => l.isVerified)
    } else if (selectedTab === 'rejected') {
      filtered = filtered.filter(l => l.verificationStatus === 'rejected')
    }

    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(l => 
        l.user.name.toLowerCase().includes(query) ||
        l.user.email.toLowerCase().includes(query) ||
        l.syndicateCardNumber.toLowerCase().includes(query) ||
        l.whatsappNumber.toLowerCase().includes(query)
      )
    }

    setFilteredLawyers(filtered)
  }

  const handleAction = async () => {
    if (!selectedLawyer) return

    if (actionType === 'reject' && !rejectionReason) {
      toast({
        title: 'خطأ',
        description: 'يجب كتابة سبب الرفض',
        variant: 'destructive',
      })
      return
    }

    setIsProcessing(true)
    try {
      const response = await fetch(`/api/admin/lawyers/${selectedLawyer.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: actionType === 'activate' ? 'approve' : actionType,
          rejectionReason,
          suspendReason: actionType === 'suspend' ? rejectionReason : undefined
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'فشل تنفيذ الإجراء')
      }

      toast({
        title: 'تم بنجاح',
        description: data.message,
      })

      setIsActionDialogOpen(false)
      setRejectionReason('')
      setSelectedLawyer(null)
      fetchLawyers()

    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ',
        variant: 'destructive',
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const openActionDialog = (lawyer: any, action: 'approve' | 'reject' | 'suspend' | 'activate') => {
    setSelectedLawyer(lawyer)
    setActionType(action)
    setRejectionReason('')
    setIsActionDialogOpen(true)
  }

  const openViewDialog = (lawyer: any) => {
    setViewingLawyer(lawyer)
    setIsViewDialogOpen(true)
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

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">إدارة المحامين</h1>
        <p className="text-gray-600">إدارة وتوثيق حسابات المحامين</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">إجمالي المحامين</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-blue-600" />
              <span className="text-2xl font-bold">{lawyers.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">طلبات معلقة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-600" />
              <span className="text-2xl font-bold">{lawyers.filter(l => l.verificationStatus === 'pending').length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">محامين موثقين</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <span className="text-2xl font-bold">{lawyers.filter(l => l.isVerified).length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">محامين موقوفين</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Ban className="h-5 w-5 text-red-600" />
              <span className="text-2xl font-bold">{lawyers.filter(l => l.isSuspended).length}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={selectedTab === 'all' ? 'default' : 'outline'}
                onClick={() => setSelectedTab('all')}
                className={selectedTab === 'all' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
              >
                الكل ({lawyers.length})
              </Button>
              <Button
                variant={selectedTab === 'pending' ? 'default' : 'outline'}
                onClick={() => setSelectedTab('pending')}
              >
                معلقة ({lawyers.filter(l => l.verificationStatus === 'pending').length})
              </Button>
              <Button
                variant={selectedTab === 'verified' ? 'default' : 'outline'}
                onClick={() => setSelectedTab('verified')}
              >
                موثق ({lawyers.filter(l => l.isVerified).length})
              </Button>
              <Button
                variant={selectedTab === 'rejected' ? 'default' : 'outline'}
                onClick={() => setSelectedTab('rejected')}
              >
                مرفوض ({lawyers.filter(l => l.verificationStatus === 'rejected').length})
              </Button>
            </div>

            <div className="relative flex-1 max-w-md">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="ابحث بالاسم، البريد، رقم القيد..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lawyers List */}
      {filteredLawyers.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg">لا توجد نتائج</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredLawyers.map((lawyer) => (
            <Card key={lawyer.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="h-8 w-8 text-emerald-600" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <h3 className="font-bold text-lg">{lawyer.user.name}</h3>
                        {lawyer.isVerified && (
                          <Badge className="bg-emerald-600">
                            <ShieldCheck className="ml-1 h-3 w-3" />
                            موثق
                          </Badge>
                        )}
                        {lawyer.verificationStatus === 'pending' && (
                          <Badge className="bg-yellow-100 text-yellow-800">
                            <Clock className="ml-1 h-3 w-3" />
                            معلق
                          </Badge>
                        )}
                        {lawyer.verificationStatus === 'rejected' && (
                          <Badge className="bg-red-100 text-red-800">
                            <XCircle className="ml-1 h-3 w-3" />
                            مرفوض
                          </Badge>
                        )}
                        {lawyer.isSuspended && (
                          <Badge variant="destructive">
                            <Ban className="ml-1 h-3 w-3" />
                            موقوف
                          </Badge>
                        )}
                      </div>

                      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3 text-sm mb-3">
                        <div>
                          <p className="text-gray-500">البريد الإلكتروني</p>
                          <p className="font-medium">{lawyer.user.email}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">رقم القيد</p>
                          <p className="font-medium">{lawyer.syndicateCardNumber}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">الواتساب</p>
                          <p className="font-medium">{lawyer.whatsappNumber}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">التاريخ</p>
                          <p className="font-medium">{new Date(lawyer.createdAt).toLocaleDateString('ar-EG')}</p>
                        </div>
                      </div>

                      {lawyer.professionalTitle && (
                        <div className="text-sm mb-2">
                          <span className="text-gray-500">الصفة: </span>
                          <span className="font-medium">{lawyer.professionalTitle}</span>
                        </div>
                      )}

                      {lawyer.specialization && (
                        <div className="text-sm mb-2">
                          <span className="text-gray-500">التخصص: </span>
                          <span className="font-medium">{lawyer.specialization}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-4 text-sm mt-3">
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-semibold">{lawyer.averageRating > 0 ? lawyer.averageRating.toFixed(1) : '-'}</span>
                          <span className="text-gray-500">({lawyer.totalReviews} تقييم)</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-500">
                          <FileText className="h-4 w-4" />
                          <span>{lawyer.tasksCompleted} مهام منجزة</span>
                        </div>
                      </div>

                      {lawyer.rejectionReason && (
                        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded">
                          <p className="text-sm text-red-800">
                            <span className="font-semibold">سبب الرفض:</span> {lawyer.rejectionReason}
                          </p>
                        </div>
                      )}

                      {lawyer.suspensionReason && (
                        <div className="mt-3 p-3 bg-orange-50 border border-orange-200 rounded">
                          <p className="text-sm text-orange-800">
                            <span className="font-semibold">سبب الإيقاف:</span> {lawyer.suspensionReason}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 mr-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openViewDialog(lawyer)}
                    >
                      عرض التفاصيل
                    </Button>
                    
                    {lawyer.verificationStatus === 'pending' && !lawyer.isSuspended && (
                      <>
                        <Button
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700"
                          onClick={() => openActionDialog(lawyer, 'approve')}
                        >
                          <CheckCircle className="ml-1 h-4 w-4" />
                          اعتماد
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => openActionDialog(lawyer, 'reject')}
                        >
                          <XCircle className="ml-1 h-4 w-4" />
                          رفض
                        </Button>
                      </>
                    )}

                    {lawyer.isVerified && !lawyer.isSuspended && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => openActionDialog(lawyer, 'suspend')}
                      >
                        <Ban className="ml-1 h-4 w-4" />
                        إيقاف
                      </Button>
                    )}

                    {lawyer.isSuspended && (
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => openActionDialog(lawyer, 'activate')}
                      >
                        <CheckCircle className="ml-1 h-4 w-4" />
                        تفعيل
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Action Dialog */}
      <Dialog open={isActionDialogOpen} onOpenChange={setIsActionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === 'approve' && 'اعتماد المحامي'}
              {actionType === 'reject' && 'رفض طلب التسجيل'}
              {actionType === 'suspend' && 'إيقاف المحامي'}
              {actionType === 'activate' && 'تفعيل المحامي'}
            </DialogTitle>
            <DialogDescription>
              {actionType === 'approve' && 'هل أنت متأكد من اعتماد هذا المحامي؟'}
              {actionType === 'reject' && 'يرجى كتابة سبب رفض طلب المحامي'}
              {actionType === 'suspend' && 'يرجى كتابة سبب إيقاف حساب هذا المحامي'}
              {actionType === 'activate' && 'هل أنت متأكد من تفعيل حساب هذا المحامي؟'}
            </DialogDescription>
          </DialogHeader>
          
          {(actionType === 'reject' || actionType === 'suspend') && (
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="reason">
                  {actionType === 'reject' ? 'سبب الرفض' : 'سبب الإيقاف'} *
                </Label>
                <Textarea
                  id="reason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="اكتب السبب هنا..."
                  rows={4}
                  className="mt-2"
                />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              className="flex-1"
              variant={actionType === 'approve' || actionType === 'activate' ? 'default' : 'destructive'}
              onClick={handleAction}
              disabled={isProcessing || ((actionType === 'reject' || actionType === 'suspend') && !rejectionReason)}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  جاري التنفيذ...
                </>
              ) : (
                'تأكيد'
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setIsActionDialogOpen(false)
                setRejectionReason('')
                setSelectedLawyer(null)
              }}
            >
              إلغاء
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تفاصيل المحامي</DialogTitle>
          </DialogHeader>
          
          {viewingLawyer && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center">
                  <User className="h-10 w-10 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">{viewingLawyer.user.name}</h3>
                  <p className="text-gray-500">{viewingLawyer.professionalTitle || 'محامي'}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 text-sm">البريد الإلكتروني</p>
                  <p className="font-medium">{viewingLawyer.user.email}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">رقم الهاتف</p>
                  <p className="font-medium">{viewingLawyer.user.phone || '-'}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">رقم الواتساب</p>
                  <p className="font-medium">{viewingLawyer.whatsappNumber}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">رقم القيد</p>
                  <p className="font-medium">{viewingLawyer.syndicateCardNumber}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">التخصص</p>
                  <p className="font-medium">{viewingLawyer.specialization || '-'}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">حالة التوثيق</p>
                  <p className="font-medium">
                    {viewingLawyer.verificationStatus === 'approved' && 'معتمد'}
                    {viewingLawyer.verificationStatus === 'pending' && 'قيد المراجعة'}
                    {viewingLawyer.verificationStatus === 'rejected' && 'مرفوض'}
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4 pt-4 border-t">
                <Card>
                  <CardContent className="p-4 text-center">
                    <p className="text-2xl font-bold text-emerald-600">{viewingLawyer.tasksCompleted}</p>
                    <p className="text-sm text-gray-500">مهام منجزة</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <p className="text-2xl font-bold text-blue-600">{viewingLawyer.averageRating > 0 ? viewingLawyer.averageRating.toFixed(1) : '-'}</p>
                    <p className="text-sm text-gray-500">التقييم</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <p className="text-2xl font-bold text-purple-600">{viewingLawyer.totalReviews}</p>
                    <p className="text-sm text-gray-500">التقييمات</p>
                  </CardContent>
                </Card>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-semibold mb-2">الإحصائيات</h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">نسبة الإنجاز:</span>
                    <span className="font-medium">{viewingLawyer.completionRate ? `${viewingLawyer.completionRate.toFixed(0)}%` : '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">التسليم في الوقت:</span>
                    <span className="font-medium">{viewingLawyer.onTimeDeliveryRate ? `${viewingLawyer.onTimeDeliveryRate.toFixed(0)}%` : '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">المهام الجارية:</span>
                    <span className="font-medium">{viewingLawyer.tasksInProgress}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">نوع الاشتراك:</span>
                    <span className="font-medium">{viewingLawyer.subscriptionType === 'pro' ? 'Pro' : 'مجاني'}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-semibold mb-2">المناطق</h4>
                <div className="flex flex-wrap gap-2">
                  {JSON.parse(viewingLawyer.availableCities || '[]').length > 0 ? (
                    JSON.parse(viewingLawyer.availableCities || '[]').map((cityId: string, idx: number) => (
                      <Badge key={idx} variant="outline">{cityId}</Badge>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm">لم يتم تحديد مناطق</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
