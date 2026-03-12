'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Settings, Save, User, Bell, Shield } from 'lucide-react'

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'security'>('profile')

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">الإعدادات</h2>
        <p className="text-gray-600 mt-2">إدارة إعدادات الحساب والنظام</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={activeTab === 'profile' ? 'default' : 'outline'}
          onClick={() => setActiveTab('profile')}
        >
          <User className="ml-2 h-4 w-4" />
          الملف الشخصي
        </Button>
        <Button
          variant={activeTab === 'notifications' ? 'default' : 'outline'}
          onClick={() => setActiveTab('notifications')}
        >
          <Bell className="ml-2 h-4 w-4" />
          الإشعارات
        </Button>
        <Button
          variant={activeTab === 'security' ? 'default' : 'outline'}
          onClick={() => setActiveTab('security')}
        >
          <Shield className="ml-2 h-4 w-4" />
          الأمان
        </Button>
      </div>

      {/* Profile Settings */}
      {activeTab === 'profile' && (
        <Card>
          <CardHeader>
            <CardTitle>معلومات الحساب</CardTitle>
            <CardDescription>قم بتحديث معلومات حسابك الشخصية</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">الاسم</Label>
              <Input id="name" defaultValue="مدير النظام" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input id="email" type="email" defaultValue="admin@lawyers.com" disabled />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">رقم الهاتف</Label>
              <Input id="phone" defaultValue="+20 100 000 0000" />
            </div>
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              <Save className="ml-2 h-4 w-4" />
              حفظ التغييرات
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Notification Settings */}
      {activeTab === 'notifications' && (
        <Card>
          <CardHeader>
            <CardTitle>إعدادات الإشعارات</CardTitle>
            <CardDescription>تحكم في الإشعارات التي تتلقاها</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">إشعارات المهام الجديدة</p>
                <p className="text-sm text-gray-500">تلقي إشعارات عند إنشاء مهام جديدة</p>
              </div>
              <input type="checkbox" defaultChecked className="h-5 w-5" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">إشعارات طلبات التوثيق</p>
                <p className="text-sm text-gray-500">تلقي إشعارات عند تقديم محامي طلب توثيق</p>
              </div>
              <input type="checkbox" defaultChecked className="h-5 w-5" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">إشعارات المستخدمين الجدد</p>
                <p className="text-sm text-gray-500">تلقي إشعارات عند تسجيل مستخدم جديد</p>
              </div>
              <input type="checkbox" defaultChecked className="h-5 w-5" />
            </div>
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              <Save className="ml-2 h-4 w-4" />
              حفظ التغييرات
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Security Settings */}
      {activeTab === 'security' && (
        <Card>
          <CardHeader>
            <CardTitle>إعدادات الأمان</CardTitle>
            <CardDescription>قم بتحديث كلمة المرور والإعدادات الأمنية</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="current-password">كلمة المرور الحالية</Label>
              <Input id="current-password" type="password" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="new-password">كلمة المرور الجديدة</Label>
              <Input id="new-password" type="password" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="confirm-password">تأكيد كلمة المرور</Label>
              <Input id="confirm-password" type="password" />
            </div>
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              <Save className="ml-2 h-4 w-4" />
              تحديث كلمة المرور
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

