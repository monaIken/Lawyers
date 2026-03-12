'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Scale, ArrowLeft, MapPin, Phone, Mail, Star, Clock, CheckCircle, Award, MessageSquare, FileText, Loader2, AlertCircle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export default function LawyerProfilePage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  
  const [lawyer, setLawyer] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchLawyer()
  }, [params.id])

  const fetchLawyer = async () => {
    try {
      const response = await fetch(`/api/lawyers/${params.id}`)
      const data = await response.json()
      
      if (response.ok) {
        setLawyer(data.lawyer)
      } else {
        toast({
          title: 'خطأ',
          description: data.error || 'فشل جلب بيانات المحامي',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Fetch lawyer error:', error)
      toast({
        title: 'خطأ',
        description: 'حدث خطأ أثناء جلب بيانات المحامي',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  if (!lawyer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <Card className="max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg mb-4">المحامي غير موجود</p>
            <Link href="/">
              <Button variant="outline">
                <ArrowLeft className="ml-2 h-4 w-4" />
                العودة للرئيسية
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
          <div className="flex items-center gap-4">
            <Link href="/">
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
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Lawyer Info */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Scale className="h-10 w-10 text-emerald-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <CardTitle className="text-2xl">{lawyer.user.name}</CardTitle>
                      {lawyer.isVerified && (
                        <Badge className="bg-emerald-600">
                          <CheckCircle className="ml-1 h-3 w-3" />
                          موثق
                        </Badge>
                      )}
                      {lawyer.isSuspended && (
                        <Badge variant="destructive">موقوف</Badge>
                      )}
                    </div>
                    {lawyer.professionalTitle && (
                      <p className="text-gray-600 mb-2">{lawyer.professionalTitle}</p>
                    )}
                    {lawyer.specialization && (
                      <p className="text-gray-500 text-sm">{lawyer.specialization}</p>
                    )}
                    {lawyer.averageRating > 0 && (
                      <div className="flex items-center gap-1 mt-2">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{lawyer.averageRating.toFixed(1)}</span>
                        <span className="text-gray-500 text-sm">({lawyer.totalReviews} تقييم)</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {lawyer.bio && (
                  <div className="mb-6">
                    <h3 className="font-semibold mb-2">نبذة عن المحامي</h3>
                    <p className="text-gray-600">{lawyer.bio}</p>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="h-4 w-4" />
                    <span>{lawyer.whatsappNumber}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Mail className="h-4 w-4" />
                    <span>{lawyer.user.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <FileText className="h-4 w-4" />
                    <span>رقم القيد: {lawyer.syndicateCardNumber}</span>
                  </div>
                  {lawyer.subscriptionType === 'pro' && (
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-amber-600" />
                      <Badge className="bg-amber-100 text-amber-800">عضو Pro</Badge>
                    </div>
                  )}
                </div>

                {/* Badges */}
                {lawyer.badges.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-semibold mb-3">الشارات</h3>
                    <div className="flex flex-wrap gap-2">
                      {lawyer.badges.map((lb: any) => (
                        <Badge key={lb.badge.id} variant="outline" className="gap-1">
                          <Award className="h-3 w-3" />
                          {lb.badge.nameAr}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Services */}
                {lawyer.services.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3">الخدمات المقدمة</h3>
                    <div className="space-y-2">
                      {lawyer.services.map((service: any) => (
                        <Card key={service.id} className="border">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-semibold">{service.title}</h4>
                                <p className="text-sm text-gray-600 mt-1">{service.description}</p>
                              </div>
                              {service.priceFrom && (
                                <div className="text-emerald-600 font-semibold">
                                  من {service.priceFrom} ج.م
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Reviews */}
            <Card>
              <CardHeader>
                <CardTitle>التقييمات ({lawyer.reviews.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {lawyer.reviews.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Star className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p>لا توجد تقييمات بعد</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {lawyer.reviews.map((review: any) => (
                      <Card key={review.id} className="border">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <p className="font-semibold">{review.reviewer.name}</p>
                              <p className="text-sm text-gray-500">
                                {new Date(review.createdAt).toLocaleDateString('ar-EG')}
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              <span className="font-semibold">{review.rating}</span>
                            </div>
                          </div>
                          {review.comment && (
                            <p className="text-gray-600 text-sm">{review.comment}</p>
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
            {/* Stats Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">الإحصائيات</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">المهام المنجزة</span>
                  <span className="font-bold text-emerald-600">{lawyer.tasksCompleted}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">المهام الجارية</span>
                  <span className="font-bold text-blue-600">{lawyer.tasksInProgress}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">نسبة الإنجاز</span>
                  <span className="font-bold">
                    {lawyer.completionRate ? `${lawyer.completionRate.toFixed(0)}%` : '-'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">التسليم في الوقت</span>
                  <span className="font-bold">
                    {lawyer.onTimeDeliveryRate ? `${lawyer.onTimeDeliveryRate.toFixed(0)}%` : '-'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">التقييم العام</span>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-bold">
                      {lawyer.averageRating > 0 ? lawyer.averageRating.toFixed(1) : '-'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Card */}
            {lawyer.isVerified && !lawyer.isSuspended && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">تواصل مع المحامي</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700">
                    <MessageSquare className="ml-2 h-4 w-4" />
                    إرسال رسالة
                  </Button>
                  <Button className="w-full bg-green-600 hover:bg-green-700" variant="default">
                    <Phone className="ml-2 h-4 w-4" />
                    واتساب
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Verification Info */}
            {lawyer.isVerified && (
              <Card className="bg-emerald-50 border-emerald-200">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-semibold">حساب موثق</span>
                  </div>
                  <p className="text-sm text-emerald-700 mt-2">
                    تم التحقق من هوية هذا المحامي وبياناته المهنية
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
