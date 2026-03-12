'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Scale, ArrowLeft, MapPin, DollarSign, Star, Filter, Loader2, AlertCircle, Search } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export default function ServicesPage() {
  const { toast } = useToast()
  
  const [isLoading, setIsLoading] = useState(true)
  const [services, setServices] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchServices()
  }, [])

  const fetchServices = async () => {
    try {
      const response = await fetch('/api/services')
      const data = await response.json()
      
      if (response.ok) {
        setServices(data.services)
      }
    } catch (error) {
      console.error('Fetch services error:', error)
      toast({
        title: 'خطأ',
        description: 'حدث خطأ أثناء جلب الخدمات',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const filteredServices = services.filter(service =>
    service.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.lawyer.user.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="ml-2 h-4 w-4" />
                  العودة
                </Button>
              </Link>
              <Link href="/" className="flex items-center gap-2">
                <Scale className="h-8 w-8 text-emerald-600" />
                <span className="text-xl font-bold text-gray-900 hidden sm:block">سوق الخدمات</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Search Bar */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="ابحث عن خدمة، محامي، أو تخصص..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pr-10 pl-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Services Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
          </div>
        ) : filteredServices.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-600 text-lg mb-2">
                {searchQuery ? 'لا توجد نتائج مطابقة' : 'لا توجد خدمات حالياً'}
              </p>
              <p className="text-gray-500 text-sm">
                {searchQuery ? 'جرب البحث بكلمات مختلفة' : 'سيتم إضافة خدمات قريباً'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <Link key={service.id} href={`/lawyers/${service.lawyerId}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <CardHeader>
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <Scale className="h-6 w-6 text-emerald-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg line-clamp-1">{service.title}</CardTitle>
                        <p className="text-sm text-gray-500 truncate">{service.lawyer.user.name}</p>
                      </div>
                    </div>
                    {service.lawyer.averageRating > 0 && (
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{service.lawyer.averageRating.toFixed(1)}</span>
                        <span className="text-gray-500">({service.lawyer.totalReviews})</span>
                      </div>
                    )}
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{service.description}</p>
                    
                    <div className="flex items-center justify-between mb-4">
                      {service.priceFrom && (
                        <div className="flex items-center gap-1 text-emerald-600 font-semibold">
                          <DollarSign className="h-4 w-4" />
                          <span>
                            {service.priceTo 
                              ? `${service.priceFrom} - ${service.priceTo} ج.م`
                              : `من ${service.priceFrom} ج.م`
                            }
                          </span>
                        </div>
                      )}
                      {service.lawyer.isVerified && (
                        <Badge className="bg-emerald-100 text-emerald-800 text-xs">
                          موثق
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {JSON.parse(service.cities || '[]').length} محافظة
                      </span>
                      <span>•</span>
                      <span>{service.lawyer.tasksCompleted} مهمة منجزة</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
