'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { BookOpen, FileText, Download, Eye } from 'lucide-react'

export default function AdminLibraryPage() {
  const [templates, setTemplates] = useState<any[]>([])
  const [guides, setGuides] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'templates' | 'guides'>('templates')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // Fetch templates
      const templatesRes = await fetch('/api/library')
      const templatesData = await templatesRes.json()
      setTemplates(templatesData.templates || [])
      
      // For guides, we'd need another endpoint - showing static for now
      setGuides([
        { id: '1', title: 'دليل المستخدم الجديد', views: 234 },
        { id: '2', title: 'كيفية نشر مهمة جديدة', views: 456 },
        { id: '3', title: 'إجراءات المحكمة الابتدائية', views: 123 }
      ])
    } catch (error) {
      console.error('Fetch library error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">المكتبة القانونية</h2>
        <p className="text-gray-600 mt-2">إدارة النماذج القانونية والأدلة</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={activeTab === 'templates' ? 'default' : 'outline'}
          onClick={() => setActiveTab('templates')}
        >
          <FileText className="ml-2 h-4 w-4" />
          النماذج ({templates.length})
        </Button>
        <Button
          variant={activeTab === 'guides' ? 'default' : 'outline'}
          onClick={() => setActiveTab('guides')}
        >
          <BookOpen className="ml-2 h-4 w-4" />
          الأدلة ({guides.length})
        </Button>
      </div>

      {/* Templates */}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((template) => (
            <Card key={template.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{template.title}</CardTitle>
                <CardDescription className="line-clamp-2">{template.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <Badge variant="outline">{template.category}</Badge>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Download className="h-4 w-4" />
                    {template.downloads || 0}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Guides */}
      {activeTab === 'guides' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {guides.map((guide) => (
            <Card key={guide.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{guide.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <Badge variant="outline">{guide.category || 'إجراءات'}</Badge>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Eye className="h-4 w-4" />
                    {guide.views}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

