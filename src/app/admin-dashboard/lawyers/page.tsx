'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Shield, CheckCircle, XCircle, Clock, Users } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

type LawyerStatus = 'pending' | 'approved' | 'rejected' | 'all'

export default function AdminLawyersPage() {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [lawyers, setLawyers] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<LawyerStatus>('all')

  useEffect(() => { fetchLawyers() }, [activeTab])

  const fetchLawyers = async () => {
    try {
      const statusParam = activeTab === 'all' ? '' : `&status=${activeTab}`
      const response = await fetch(`/api/admin/lawyers?${statusParam}`)
      if (response.ok) {
        const data = await response.json()
        setLawyers(data.lawyers || [])
      }
    } catch (error) {
      console.error('Fetch lawyers error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleApprove = async (lawyerId: string) => {
    try {
      const response = await fetch(`/api/admin/lawyers/${lawyerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approve' }),
      })
      if (!response.ok) throw new Error('فشل العملية')
      toast({ title: 'تمت الموافقة', description: 'تم توثيق المحامي بنجاح' })
      fetchLawyers()
    } catch (error) {
      toast({ title: 'خطأ', description: 'فشلت العملية', variant: 'destructive' })
    }
  }

  const handleReject = async (lawyerId: string) => {
    const reason = prompt('سبب الرفض:')
    if (!reason) return
    try {
      const response = await fetch(`/api/admin/lawyers/${lawyerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reject', rejectionReason: reason }),
      })
      if (!response.ok) throw new Error('فشل العملية')
      toast({ title: 'تم الرفض', description: 'تم رفض طلب التوثيق' })
      fetchLawyers()
    } catch (error) {
      toast({ title: 'خطأ', description: 'فشلت العملية', variant: 'destructive' })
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
    <>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">إدارة المحاميين</h2>
        <p className="text-gray-600 mt-2">مراجعة طلبات التوثيق وإدارة المحاميين</p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as LawyerStatus)}>
        <TabsList className="mb-6">
          <TabsTrigger value="all"><Users className="h-4 w-4 ml-2" />الكل</TabsTrigger>
          <TabsTrigger value="pending"><Clock className="h-4 w-4 ml-2" />في الانتظار</TabsTrigger>
          <TabsTrigger value="approved"><CheckCircle className="h-4 w-4 ml-2" />موثقيين</TabsTrigger>
          <TabsTrigger value="rejected"><XCircle className="h-4 w-4 ml-2" />مرفوضين</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          {lawyers.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Shield className="h-12 w-12 text-gray-400 mb-4"></Shield>
                <p className="text-gray-600 text-lg">لا توجد طلبات</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {lawyers.map((lawyer) => (
                <Card key={lawyer.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-xl">{lawyer.user?.name}</CardTitle>
                        <CardDescription className="space-y-1 mt-2">
                          <p>{lawyer.user?.email}</p>
                          <p><strong>رقم القيد:</strong> {lawyer.syndicateCardNumber}</p>
                          <p><strong>الصفة:</strong> {lawyer.professionalTitle || 'غير محدد'}</p>
                          <p><strong>التخصص:</strong> {lawyer.specialization || 'غير محدد'}</p>
                        </CardDescription>
                      </div>
                      <div>
                        {lawyer.verificationStatus === 'pending' && <Badge className="bg-orange-100 text-orange-800">في الانتظار</Badge>}
                        {lawyer.verificationStatus === 'approved' && <Badge className="bg-green-100 text-green-800">موثق</Badge>}
                        {lawyer.verificationStatus === 'rejected' && <Badge className="bg-red-100 text-red-800">مرفوض</Badge>}
                      </div>
                    </div>
                  </CardHeader>
                  {lawyer.verificationStatus === 'pending' && (
                    <CardContent>
                      <div className="flex gap-3">
                        <Button onClick={() => handleApprove(lawyer.id)} className="bg-green-600 hover:bg-green-700">موافقة</Button>
                        <Button onClick={() => handleReject(lawyer.id)} variant="destructive">رفض</Button>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </>
  )
}
