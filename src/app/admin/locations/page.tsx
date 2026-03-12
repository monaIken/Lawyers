'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Loader2, 
  MapPin, 
  Scale,
  Building2,
  Search,
  AlertCircle
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export default function AdminLocationsPage() {
  const { toast } = useToast()
  
  const [isLoading, setIsLoading] = useState(true)
  const [governorates, setGovernorates] = useState<any[]>([])
  const [cities, setCities] = useState<any[]>([])
  const [courts, setCourts] = useState<any[]>([])
  
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [dialogType, setDialogType] = useState<'governorate' | 'city' | 'court'>('governorate')
  const [editingItem, setEditingItem] = useState<any>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  
  const [formData, setFormData] = useState({
    nameAr: '',
    nameEn: '',
    governorateId: '',
    cityId: '',
    courtType: '',
    order: 0,
  })

  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchLocations()
  }, [])

  const fetchLocations = async () => {
    try {
      const response = await fetch('/api/admin/locations/all')
      const data = await response.json()
      
      if (response.ok) {
        setGovernorates(data.governorates)
        setCities(data.cities)
        setCourts(data.courts)
      }
    } catch (error) {
      console.error('Fetch locations error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const openDialog = (type: 'governorate' | 'city' | 'court', item: any = null) => {
    setDialogType(type)
    setEditingItem(item)
    
    if (item) {
      setFormData({
        nameAr: item.nameAr,
        nameEn: item.nameEn,
        governorateId: item.governorateId || '',
        cityId: item.cityId || '',
        courtType: item.courtType || '',
        order: item.order || 0,
      })
    } else {
      setFormData({
        nameAr: '',
        nameEn: '',
        governorateId: '',
        cityId: '',
        courtType: '',
        order: 0,
      })
    }
    
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)

    try {
      const url = editingItem 
        ? `/api/admin/locations/${dialogType}/${editingItem.id}`
        : `/api/admin/locations/${dialogType}`
      
      const method = editingItem ? 'PATCH' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'فشل العملية')
      }

      toast({
        title: 'تم بنجاح',
        description: data.message,
      })

      setIsDialogOpen(false)
      setFormData({
        nameAr: '',
        nameEn: '',
        governorateId: '',
        cityId: '',
        courtType: '',
        order: 0,
      })
      fetchLocations()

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

  const handleDelete = async (type: 'governorate' | 'city' | 'court', id: string) => {
    if (!confirm('هل أنت متأكد من الحذف؟')) return

    try {
      const response = await fetch(`/api/admin/locations/${type}/${id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'فشل الحذف')
      }

      toast({
        title: 'تم الحذف',
        description: data.message,
      })

      fetchLocations()

    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ',
        variant: 'destructive',
      })
    }
  }

  const handleToggleActive = async (type: 'governorate' | 'city' | 'court', id: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/admin/locations/${type}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'فشل التحديث')
      }

      fetchLocations()

    } catch (error) {
      toast({
        title: 'خطأ',
        description: error instanceof Error ? error.message : 'حدث خطأ',
        variant: 'destructive',
      })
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

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">إدارة المواقع</h1>
        <p className="text-gray-600">إدارة المحافظات والمدن والمحاكم</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              المحافظات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{governorates.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              المدن
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{cities.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Scale className="h-4 w-4" />
              المحاكم
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{courts.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="governorates" className="space-y-6">
        <TabsList>
          <TabsTrigger value="governorates">المحافظات</TabsTrigger>
          <TabsTrigger value="cities">المدن</TabsTrigger>
          <TabsTrigger value="courts">المحاكم</TabsTrigger>
        </TabsList>

        {/* Governorates Tab */}
        <TabsContent value="governorates">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>المحافظات</CardTitle>
                  <CardDescription>إدارة محافظات مصر</CardDescription>
                </div>
                <Button onClick={() => openDialog('governorate')} className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="ml-2 h-4 w-4" />
                  إضافة محافظة
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {governorates.map((gov) => (
                  <div key={gov.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-semibold">{gov.nameAr}</h4>
                      <p className="text-sm text-gray-500">{gov.nameEn}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={gov.isActive ? 'default' : 'secondary'}>
                        {gov.isActive ? 'فعال' : 'غير فعال'}
                      </Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleToggleActive('governorate', gov.id, gov.isActive)}
                      >
                        {gov.isActive ? 'إيقاف' : 'تفعيل'}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openDialog('governorate', gov)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete('governorate', gov.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Cities Tab */}
        <TabsContent value="cities">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>المدن</CardTitle>
                  <CardDescription>إدارة مدن المحافظات</CardDescription>
                </div>
                <Button onClick={() => openDialog('city')} className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="ml-2 h-4 w-4" />
                  إضافة مدينة
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {cities.map((city) => {
                  const governorate = governorates.find(g => g.id === city.governorateId)
                  return (
                    <div key={city.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-semibold">{city.nameAr}</h4>
                        <p className="text-sm text-gray-500">{city.nameEn}</p>
                        <p className="text-xs text-emerald-600 mt-1">
                          {governorate?.nameAr}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={city.isActive ? 'default' : 'secondary'}>
                          {city.isActive ? 'فعال' : 'غير فعال'}
                        </Badge>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleToggleActive('city', city.id, city.isActive)}
                        >
                          {city.isActive ? 'إيقاف' : 'تفعيل'}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openDialog('city', city)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete('city', city.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Courts Tab */}
        <TabsContent value="courts">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>المحاكم</CardTitle>
                  <CardDescription>إدارة محاكم المدن</CardDescription>
                </div>
                <Button onClick={() => openDialog('court')} className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="ml-2 h-4 w-4" />
                  إضافة محكمة
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {courts.map((court) => {
                  const city = cities.find(c => c.id === court.cityId)
                  const governorate = city ? governorates.find(g => g.id === city.governorateId) : null
                  return (
                    <div key={court.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-semibold">{court.nameAr}</h4>
                        <p className="text-sm text-gray-500">{court.nameEn}</p>
                        <div className="flex gap-2 mt-1">
                          <Badge variant="outline">{court.courtType}</Badge>
                          {city && (
                            <span className="text-xs text-emerald-600">
                              {governorate?.nameAr} - {city.nameAr}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={court.isActive ? 'default' : 'secondary'}>
                          {court.isActive ? 'فعال' : 'غير فعال'}
                        </Badge>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleToggleActive('court', court.id, court.isActive)}
                        >
                          {court.isActive ? 'إيقاف' : 'تفعيل'}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openDialog('court', court)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete('court', court.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'تعديل' : 'إضافة'}{' '}
              {dialogType === 'governorate' && 'محافظة'}
              {dialogType === 'city' && 'مدينة'}
              {dialogType === 'court' && 'محكمة'}
            </DialogTitle>
            <DialogDescription>
              {dialogType === 'governorate' && 'أدخل بيانات المحافظة'}
              {dialogType === 'city' && 'أدخل بيانات المدينة'}
              {dialogType === 'court' && 'أدخل بيانات المحكمة'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nameAr">الاسم بالعربية *</Label>
                <Input
                  id="nameAr"
                  value={formData.nameAr}
                  onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="nameEn">الاسم بالإنجليزية *</Label>
                <Input
                  id="nameEn"
                  value={formData.nameEn}
                  onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                  required
                />
              </div>
            </div>

            {dialogType === 'city' && (
              <div>
                <Label htmlFor="governorateId">المحافظة *</Label>
                <select
                  id="governorateId"
                  value={formData.governorateId}
                  onChange={(e) => setFormData({ ...formData, governorateId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                >
                  <option value="">اختر المحافظة</option>
                  {governorates.map((gov) => (
                    <option key={gov.id} value={gov.id}>
                      {gov.nameAr}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {dialogType === 'court' && (
              <>
                <div>
                  <Label htmlFor="governorateId">المحافظة *</Label>
                  <select
                    id="governorateId"
                    value={formData.governorateId}
                    onChange={(e) => {
                      setFormData({ ...formData, governorateId: e.target.value, cityId: '' })
                    }}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  >
                    <option value="">اختر المحافظة</option>
                    {governorates.map((gov) => (
                      <option key={gov.id} value={gov.id}>
                        {gov.nameAr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="cityId">المدينة *</Label>
                  <select
                    id="cityId"
                    value={formData.cityId}
                    onChange={(e) => setFormData({ ...formData, cityId: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                    disabled={!formData.governorateId}
                  >
                    <option value="">اختر المدينة</option>
                    {cities
                      .filter(c => c.governorateId === formData.governorateId)
                      .map((city) => (
                        <option key={city.id} value={city.id}>
                          {city.nameAr}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="courtType">نوع المحكمة *</Label>
                  <select
                    id="courtType"
                    value={formData.courtType}
                    onChange={(e) => setFormData({ ...formData, courtType: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  >
                    <option value="">اختر النوع</option>
                    <option value="primary">ابتدائية</option>
                    <option value="appellate">استئناف</option>
                    <option value="family">أسرة</option>
                    <option value="economic">اقتصادية</option>
                    <option value="administrative">إدارية</option>
                    <option value="constitutional">دستورية عليا</option>
                    <option value="other">أخرى</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <Label htmlFor="order">الترتيب</Label>
              <Input
                id="order"
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                    جاري الحفظ...
                  </>
                ) : (
                  'حفظ'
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
    </div>
  )
}
