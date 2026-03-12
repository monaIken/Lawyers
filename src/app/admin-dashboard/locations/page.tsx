'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MapPin, Building } from 'lucide-react'

export default function AdminLocationsPage() {
  const [governorates, setGovernorates] = useState<any[]>([])
  const [cities, setCities] = useState<any[]>([])
  const [courts, setCourts] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'governorates' | 'cities' | 'courts'>('governorates')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchLocations()
  }, [])

  const fetchLocations = async () => {
    try {
      const [govRes, citiesRes, courtsRes] = await Promise.all([
        fetch('/api/locations?type=governorates'),
        fetch('/api/locations?type=cities'),
        fetch('/api/locations?type=courts')
      ])
      
      const govData = await govRes.json()
      const citiesData = await citiesRes.json()
      const courtsData = await courtsRes.json()
      
      setGovernorates(govData.governorates || [])
      setCities(citiesData.cities || [])
      setCourts(courtsData.courts || [])
    } catch (error) {
      console.error('Fetch locations error:', error)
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
        <h2 className="text-3xl font-bold text-gray-900">إدارة المواقع</h2>
        <p className="text-gray-600 mt-2">إدارة المحافظات والمدن والمحاكم</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={activeTab === 'governorates' ? 'default' : 'outline'}
          onClick={() => setActiveTab('governorates')}
        >
          <MapPin className="ml-2 h-4 w-4" />
          المحافظات ({governorates.length})
        </Button>
        <Button
          variant={activeTab === 'cities' ? 'default' : 'outline'}
          onClick={() => setActiveTab('cities')}
        >
          <Building className="ml-2 h-4 w-4" />
          المدن ({cities.length})
        </Button>
        <Button
          variant={activeTab === 'courts' ? 'default' : 'outline'}
          onClick={() => setActiveTab('courts')}
        >
          <Building className="ml-2 h-4 w-4" />
          المحاكم ({courts.length})
        </Button>
      </div>

      {/* Governorates */}
      {activeTab === 'governorates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {governorates.map((gov) => (
            <Card key={gov.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{gov.nameAr}</CardTitle>
                <CardDescription>{gov.nameEn}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500">الترتيب: {gov.order}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Cities */}
      {activeTab === 'cities' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cities.map((city) => (
            <Card key={city.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{city.nameAr}</CardTitle>
                <CardDescription>{city.nameEn}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500">
                  المحافظة: {governorates.find(g => g.id === city.governorateId)?.nameAr}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Courts */}
      {activeTab === 'courts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courts.map((court) => (
            <Card key={court.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{court.nameAr}</CardTitle>
                <CardDescription>{court.nameEn}</CardDescription>
              </CardHeader>
              <CardContent>
                <Badge variant="outline">{court.courtType}</Badge>
                <p className="text-sm text-gray-500 mt-2">
                  المدينة: {cities.find(c => c.id === court.cityId)?.nameAr}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

