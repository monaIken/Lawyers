'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Scale, ArrowLeft, FileText, BookOpen, Download, Eye, Loader2, AlertCircle, Search } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export default function LibraryPage() {
  const { toast } = useToast()
  
  const [isLoading, setIsLoading] = useState(true)
  const [templates, setTemplates] = useState<any[]>([])
  const [guides, setGuides] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'templates' | 'guides'>('templates')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchLibrary()
  }, [])

  const fetchLibrary = async () => {
    try {
      const response = await fetch('/api/library')
      const data = await response.json()
      
      if (response.ok) {
        setTemplates(data.templates || [])
        setGuides(data.guides || [])
      }
    } catch (error) {
      console.error('Fetch library error:', error)
      toast({
        title: 'خطأ',
        description: 'حدث خطأ أثناء جلب المحتوى',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const filteredTemplates = templates.filter(template =>
    template.titleAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredGuides = guides.filter(guide =>
    guide.titleAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
    guide.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getCategoryLabel = (category: string) => {
    const labels: { [key: string]: string } = {
      power_of_attorney: 'توكيل',
      notice: 'إنذار',
      appeal: 'استئناف',
      objection: 'تظلم',
      complaint: 'شكوى',
      procedures: 'إجراءات',
      court_info: 'معلومات المحاكم',
      other: 'أخرى',
    }
    return labels[category] || category
  }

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
                <span className="text-xl font-bold text-gray-900 hidden sm:block">المكتبة القانونية</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Search and Tabs */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="ابحث في المكتبة..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pr-10 pl-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant={activeTab === 'templates' ? 'default' : 'outline'}
                  onClick={() => setActiveTab('templates')}
                  className={activeTab === 'templates' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                >
                  <FileText className="ml-2 h-4 w-4" />
                  النماذج
                </Button>
                <Button
                  variant={activeTab === 'guides' ? 'default' : 'outline'}
                  onClick={() => setActiveTab('guides')}
                >
                  <BookOpen className="ml-2 h-4 w-4" />
                  الشروحات
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
          </div>
        ) : activeTab === 'templates' ? (
          /* Templates Grid */
          <>
            {filteredTemplates.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-600 text-lg mb-2">
                    {searchQuery ? 'لا توجد نتائج مطابقة' : 'لا توجد نماذج حالياً'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTemplates.map((template) => (
                  <Card key={template.id} className="hover:shadow-lg transition-shadow h-full">
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-1">{template.titleAr}</CardTitle>
                          <CardDescription className="text-xs">{template.title}</CardDescription>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {getCategoryLabel(template.category)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{template.descriptionAr}</p>
                      
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                        <span className="flex items-center gap-1">
                          <Download className="h-3 w-3" />
                          {template.downloads} تحميل
                        </span>
                      </div>

                      <Button className="w-full" variant="outline" size="sm">
                        <Download className="ml-2 h-4 w-4" />
                        تحميل النموذج
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        ) : (
          /* Guides Grid */
          <>
            {filteredGuides.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BookOpen className="h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-600 text-lg mb-2">
                    {searchQuery ? 'لا توجد نتائج مطابقة' : 'لا توجد شروحات حالياً'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {filteredGuides.map((guide) => (
                  <Card key={guide.id} className="hover:shadow-lg transition-shadow h-full">
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-1">{guide.titleAr}</CardTitle>
                          <CardDescription className="text-xs">{guide.title}</CardDescription>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {getCategoryLabel(guide.category)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">{guide.contentAr}</p>
                      
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {guide.views} مشاهدة
                        </span>
                      </div>

                      <Button className="w-full" variant="outline" size="sm">
                        <Eye className="ml-2 h-4 w-4" />
                        قراءة المزيد
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
