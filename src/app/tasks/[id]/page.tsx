'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Scale, ArrowLeft, MapPin, Clock, DollarSign, FileText, Loader2, AlertCircle, CheckCircle, User, Star, Send, Calendar, MessageSquare } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/stores/auth-store'

export default function TaskDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const { user, fetchUser } = useAuthStore()
  
  const [task, setTask] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmittingBid, setIsSubmittingBid] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  
  const [bidForm, setBidForm] = useState({
    price: '',
    notes: '',
    deliveryTime: '',
  })

  useEffect(() => {
    fetchUser()
    fetchTask()
  }, [params.id])

  const fetchTask = async () => {
    try {
      const response = await fetch(`/api/tasks/${params.id}`)
      const data = await response.json()
      
      if (response.ok) {
        setTask(data.task)
      } else {
        toast({
          title: 'خطأ',
          description: data.error || 'فشل جلب بيانات المهمة',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Fetch task error:', error)
      toast({
        title: 'خطأ',
        description: 'حدث خطأ أثناء جلب بيانات المهمة',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.lawyer?.isVerified) {
      toast({
        title: 'خطأ',
        description: 'يجب أن يكون حسابك موثقاً لتقديم عروض',
        variant: 'destructive',
      })
      return
    }

    setIsSubmittingBid(true)

    try {
      const response = await fetch(`/api/tasks/${params.id}/bids`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bidForm),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'فشل إرسال العرض')
      }

      toast({
        title: 'تم إرسال العرض بنجاح',
        description: data.message,
      })

      setIsDialogOpen(false)
      setBidForm({ price: '', notes: '', deliveryTime: '' })
      fetchTask()

    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء إرسال العرض',
        variant: 'destructive',
      })
    } finally {
      setIsSubmittingBid(false)
    }
  }

  const handleAcceptBid = async (bidId: string) => {
    try {
      const response = await fetch(`/api/bids/${bidId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'accept' }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'فشل قبول العرض')
      }

      toast({
        title: 'تم قبول العرض',
        description: data.message,
      })

      fetchTask()

    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء قبول العرض',
        variant: 'destructive',
      })
    }
  }

  const handleRejectBid = async (bidId: string) => {
    try {
      const response = await fetch(`/api/bids/${bidId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reject' }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'فشل رفض العرض')
      }

      toast({
        title: 'تم رفض العرض',
        description: data.message,
      })

      fetchTask()

    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ أثناء رفض العرض',
        variant: 'destructive',
      })
    }
  }

  const getTaskTypeLabel = (type: string) => {
    const types: { [key: string]: string } = {
      submit_memo: 'إيداع مذكرة',
      extract_certificate: 'استخراج شهادة',
      follow_announcement: 'متابعة إعلان',
      file_case: 'قيد دعوى',
      copy_file: 'تصوير ملف',
      receive_judgment: 'استلام حكم',
      execution_followup: 'متابعة تنفيذ',
      other: 'أخرى',
    }
    return types[type] || type
  }

  const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
      open: 'مفتوحة',
      in_progress: 'قيد التنفيذ',
      completed: 'مكتملة',
      cancelled: 'ملغاة',
      disputed: 'متنازع عليها',
    }
    return labels[status] || status
  }

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      open: 'bg-green-100 text-green-800',
      in_progress: 'bg-blue-100 text-blue-800',
      completed: 'bg-emerald-100 text-emerald-800',
      cancelled: 'bg-gray-100 text-gray-800',
      disputed: 'bg-red-100 text-red-800',
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const hasUserBidded = () => {
    if (!user?.lawyer) return false
    return task?.bids?.some((bid: any) => bid.lawyerId === user.lawyer.id)
  }

  const isTaskOwner = () => {
    return user?.id === task?.ownerId
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  if (!task) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <Card className="max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg mb-4">المهمة غير موجودة</p>
            <Link href="/tasks">
              <Button variant="outline">
                <ArrowLeft className="ml-2 h-4 w-4" />
                العودة للمهام
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/tasks">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="ml-2 h-4 w-4" />
                  العودة
                </Button>
              </Link>
              <Link href="/" className="flex items-center gap-2">
                <Scale className="h-8 w-8 text-emerald-600" />
                <span className="text-xl font-bold text-gray-900 hidden sm:block">شبكة المحامين المصريين</span>
              </Link>
            </div>
            {!user && (
              <Link href="/login">
                <Button variant="ghost">تسجيل الدخول</Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Task Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <CardTitle className="text-2xl">{task.title}</CardTitle>
                      {task.isUrgent && (
                        <Badge variant="destructive">عاجل</Badge>
                      )}
                      <Badge className={getStatusColor(task.status)}>
                        {getStatusLabel(task.status)}
                      </Badge>
                    </div>
                    <CardDescription className="flex flex-wrap items-center gap-4 text-sm">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {task.city?.governorate?.nameAr} - {task.city?.nameAr} - {task.court?.nameAr}
                      </span>
                      <span className="flex items-center gap-1">
                        <FileText className="h-4 w-4" />
                        {getTaskTypeLabel(task.taskType)}
                      </span>
                      {task.deadline && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          الموعد النهائي: {new Date(task.deadline).toLocaleDateString('ar-EG')}
                        </span>
                      )}
                    </CardDescription>
                  </div>
                  {task.budget && (
                    <div className="flex items-center gap-1 text-emerald-600 font-bold text-xl">
                      <DollarSign className="h-5 w-5" />
                      {task.budget}
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">وصف المهمة</h3>
                    <p className="text-gray-600 whitespace-pre-wrap">{task.description}</p>
                  </div>

                  {task.deliveryMethod && (
                    <div>
                      <h3 className="font-semibold mb-2">طريقة التسليم المطلوبة</h3>
                      <p className="text-gray-600">{task.deliveryMethod}</p>
                    </div>
                  )}

                  <div className="flex items-center gap-4 pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">منشئ المهمة</p>
                        <p className="font-semibold">{task.owner.name}</p>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500 mr-auto">
                      نُشرت {new Date(task.createdAt).toLocaleDateString('ar-EG')}
                    </div>
                  </div>

                  {task.assignedLawyer && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-semibold text-blue-800">المهمة مسندة إلى:</p>
                          <p className="text-blue-700">{task.assignedLawyer.user.name}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Bids Section */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>العروض ({task.bids.length})</CardTitle>
                  {task.status === 'open' && user?.lawyer?.isVerified && !hasUserBidded() && !isTaskOwner() && (
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-emerald-600 hover:bg-emerald-700">
                          <Send className="ml-2 h-4 w-4" />
                          تقديم عرض
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>تقديم عرض على المهمة</DialogTitle>
                          <DialogDescription>
                            حدد السعر والملاحظات والوقت المتوقع للإنجاز
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmitBid} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="price">السعر (ج.م) *</Label>
                            <Input
                              id="price"
                              type="number"
                              step="0.01"
                              value={bidForm.price}
                              onChange={(e) => setBidForm({ ...bidForm, price: e.target.value })}
                              placeholder="500"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="deliveryTime">الوقت المتوقع للإنجاز</Label>
                            <Input
                              id="deliveryTime"
                              value={bidForm.deliveryTime}
                              onChange={(e) => setBidForm({ ...bidForm, deliveryTime: e.target.value })}
                              placeholder="مثال: خلال يومين"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="notes">ملاحظات</Label>
                            <Textarea
                              id="notes"
                              value={bidForm.notes}
                              onChange={(e) => setBidForm({ ...bidForm, notes: e.target.value })}
                              placeholder="اكتب أي ملاحظات إضافية هنا..."
                              rows={3}
                            />
                          </div>

                          <div className="flex gap-3 pt-4">
                            <Button
                              type="submit"
                              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                              disabled={isSubmittingBid}
                            >
                              {isSubmittingBid ? (
                                <>
                                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                                  جاري الإرسال...
                                </>
                              ) : (
                                'إرسال العرض'
                              )}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setIsDialogOpen(false)}
                            >
                              إلغاء
                            </Button>
                          </div>
                        </form>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {task.bids.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <AlertCircle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p>لم يتم تقديم أي عروض بعد</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {task.bids.map((bid: any) => (
                      <Card key={bid.id} className={`border-2 ${bid.status === 'accepted' ? 'border-emerald-500 bg-emerald-50' : bid.status === 'rejected' ? 'border-gray-200 opacity-60' : 'border-gray-200'}`}>
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                                <User className="h-5 w-5 text-emerald-600" />
                              </div>
                              <div>
                                <p className="font-semibold">{bid.lawyer.user.name}</p>
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                  {bid.lawyer.averageRating > 0 && (
                                    <span className="flex items-center gap-1">
                                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                      {bid.lawyer.averageRating.toFixed(1)}
                                    </span>
                                  )}
                                  <span>• {bid.lawyer.tasksCompleted} مهمة منجزة</span>
                                </div>
                              </div>
                            </div>
                            <div className="text-left">
                              <p className="text-xl font-bold text-emerald-600">{bid.price} ج.م</p>
                              {bid.status === 'accepted' && (
                                <Badge className="bg-emerald-600">مقبول</Badge>
                              )}
                              {bid.status === 'rejected' && (
                                <Badge variant="secondary">مرفوض</Badge>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          {bid.deliveryTime && (
                            <p className="text-sm text-gray-600 mb-2">
                              <Clock className="h-3 w-3 inline ml-1" />
                              {bid.deliveryTime}
                            </p>
                          )}
                          {bid.notes && (
                            <p className="text-gray-600 text-sm">{bid.notes}</p>
                          )}
                          
                          {isTaskOwner() && task.status === 'open' && bid.status === 'pending' && (
                            <div className="flex gap-2 mt-4 pt-4 border-t">
                              <Button
                                size="sm"
                                className="bg-emerald-600 hover:bg-emerald-700"
                                onClick={() => handleAcceptBid(bid.id)}
                              >
                                <CheckCircle className="ml-1 h-4 w-4" />
                                قبول
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleRejectBid(bid.id)}
                              >
                                رفض
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Task Info Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">معلومات المهمة</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">الحالة</span>
                  <Badge className={getStatusColor(task.status)}>
                    {getStatusLabel(task.status)}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">عدد العروض</span>
                  <span className="font-semibold">{task.bids.length}</span>
                </div>
                {task.deadline && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">الموعد النهائي</span>
                    <span className="font-semibold">
                      {new Date(task.deadline).toLocaleDateString('ar-EG')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">نُشرت</span>
                  <span className="font-semibold">
                    {new Date(task.createdAt).toLocaleDateString('ar-EG')}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Location Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">الموقع</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-600">{task.city?.governorate?.nameAr}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-600">{task.city?.nameAr}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-600">{task.court?.nameAr}</span>
                </div>
              </CardContent>
            </Card>

            {task.status === 'in_progress' && isTaskOwner() && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">إجراءات سريعة</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button className="w-full" variant="outline">
                    <MessageSquare className="ml-2 h-4 w-4" />
                    فتح الشات مع المحامي
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
