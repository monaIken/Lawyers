'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Loader2, 
  BookOpen, 
  FileText,
  Search,
  Eye,
  Download,
  AlertCircle
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export default function AdminLibraryPage() {
  const { toast } = useToast()
  
  const [isLoading, setIsLoading] = useState(true)
  const [templates, setTemplates] = useState<any[]>([])
  const [guides, setGuides] = useState<any[]>([])
  
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [dialogType, setDialogType] = useState<'template' | 'guide'>('template')
  const [editingItem, setEditingItem] = useState<any>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  
  const [formData, setFormData] = useState({
    titleAr: '',
    title: '',
    descriptionAr: '',
    description: '',
    contentAr: '',
    content: '',
    category: '',
  })

  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchLibrary()
  }, [])

  const fetchLibrary = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/admin/library/all')
      const data = await response.json()
      
      if (response.ok) {
        setTemplates(data.templates || [])
        setGuides(data.guides || [])
      }
    } catch (error) {
      console.error('Fetch library error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const openDialog = (type: 'template' | 'guide', item: any = null) => {
    setDialogType(type)
    setEditingItem(item)
    
    if (item) {
      setFormData({
        titleAr: item.titleAr,
        title: item.title,
        descriptionAr: item.descriptionAr,
        description: item.description,
        contentAr: item.contentAr,
        content: item.content,
        category: item.category,
      })
    } else {
      setFormData({
        titleAr: '',
        title: '',
        descriptionAr: '',
        description: '',
        contentAr: '',
        content: '',
        category: '',
      })
    }
    
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)

    try {
      const url = editingItem 
        ? `/api/admin/library/${dialogType}/${editingItem.id}`
        : `/api/admin/library/${dialogType}`
      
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
        titleAr: '',
        title: '',
        descriptionAr: '',
        description: '',
        contentAr: '',
        content: '',
        category: '',
      })
      fetchLibrary()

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

  const handleDelete = async (type: 'template' | 'guide', id: string) => {
    if (!confirm('هل أنت متأكد من الحذف؟')) return

    try {
      const response = await fetch(`/api/admin/library/${type}/${id}`, {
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

      fetchLibrary()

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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">إدارة المكتبة</h1>
        <p className="text-gray-600">إدارة النماذج والشروحات القانونية</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              النماذج القانونية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{templates.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              الشروحات الإجرائية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{guides.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="templates" className="space-y-6">
        <TabsList>
          <TabsTrigger value="templates">النماذج</TabsTrigger>
          <TabsTrigger value="guides">الشروحات</TabsTrigger>
        </TabsList>

        {/* Templates Tab */}
        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>النماذج القانونية</CardTitle>
                  <CardDescription>نماذج التوكل، الإنذارات، التظلمات، وغيرها</CardDescription>
                </div>
                <Button onClick={() => openDialog('template')} className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="ml-2 h-4 w-4" />
                  إضافة نموذج
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {templates.map((template) => (
                  <div key={template.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-semibold">{template.titleAr}</h4>
                      <p className="text-sm text-gray-500">{template.descriptionAr}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <Badge variant="outline">{template.category}</Badge>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Download className="h-3 w-3" />
                          {template.downloads} تحميل
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(template.createdAt).toLocaleDateString('ar-EG')}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openDialog('template', template)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete('template', template.id)}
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

        {/* Guides Tab */}
        <TabsContent value="guides">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>الشروحات الإجرائية</CardTitle>
                  <CardDescription>شرح إجراءات المحاكم والقوانين</CardDescription>
                </div>
                <Button onClick={() => openDialog('guide')} className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="ml-2 h-4 w-4" />
                  إضافة شرح
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {guides.map((guide) => (
                  <div key={guide.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-semibold">{guide.titleAr}</h4>
                      <p className="text-sm text-gray-500 line-clamp-2">{guide.contentAr}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <Badge variant="outline">{guide.category}</Badge>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {guide.views} مشاهدة
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(guide.createdAt).toLocaleDateString('ar-EG')}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openDialog('guide', guide)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete('guide', guide.id)}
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
      </Tabs>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'تعديل' : 'إضافة'}{' '}
              {dialogType === 'template' ? 'نموذج قانوني' : 'شرح إجرائي'}
            </DialogTitle>
            <DialogDescription>
              {dialogType === 'template' ? 'أدخل بيانات النموذج القانوني' : 'أدخل بيانات الشرح الإجرائي'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="titleAr">العنوان بالعربية *</Label>
                <Input
                  id="titleAr"
                  value={formData.titleAr}
                  onChange={(e) => setFormData({ ...formData, titleAr: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="title">العنوان بالإنجليزية *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="category">التصنيف *</Label>
              <select
                id="category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                required
              >
                <option value="">اختر التصنيف</option>
                <option value="power_of_attorney">توكيل</option>
                <option value="notice">إنذار</option>
                <option value="appeal">استئناف</option>
                <option value="objection">تظلم</option>
                <option value="complaint">شكوى</option>
                <option value="procedures">إجراءات</option>
                <option value="court_info">معلومات المحاكم</option>
                <option value="other">أخرى</option>
              </select>
            </div>

            <div>
              <Label htmlFor="descriptionAr">الوصف بالعربية *</Label>
              <Textarea
                id="descriptionAr"
                value={formData.descriptionAr}
                onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })}
                rows={2}
                required
              />
            </div>

            <div>
              <Label htmlFor="description">الوصف بالإنجليزية *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
                required
              />
            </div>

            <div>
              <Label htmlFor="contentAr">
                {dialogType === 'template' ? 'المحتوى بالعربية *' : 'الشرح بالعربية *'}
              </Label>
              <Textarea
                id="contentAr"
                value={formData.contentAr}
                onChange={(e) => setFormData({ ...formData, contentAr: e.target.value })}
                rows={6}
                required
              />
            </div>

            <div>
              <Label htmlFor="content">
                {dialogType === 'template' ? 'المحتوى بالإنجليزية' : 'الشرح بالإنجليزية'}
              </Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={6}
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
