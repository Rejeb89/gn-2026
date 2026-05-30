import React, { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import client from '../services/client'
import { useNavigate } from 'react-router-dom'
import { Car, AlertTriangle, Building2, ArrowLeft, Hash, CalendarDays, FileText, CheckCircle2, TrendingUp, Award } from 'lucide-react'

interface Entity { id: number; name: string; category?: string }
interface Breakdown {
  id: number
  breakdownDate: string
  breakdownRef?: string | null
  breakdownType?: string | null
  repairDate?: string | null
}
interface Vehicle {
  id: number
  adminNumber: string
  vehicleType?: string | null
  type: string
  fuelType: string
  status: 'OPERATIONAL' | 'BROKEN'
  entityId: number
  entity: Entity
  securityUnit?: string | null
  breakdownRef?: string | null
  breakdownDate?: string | null
  breakdownType?: string | null
  breakdowns: Breakdown[]
}

export default function AllBrokenVehicles() {
  const navigate = useNavigate()

  const { data: vehicles = [], isLoading } = useQuery<Vehicle[]>(
    ['all-broken-vehicles'],
    async () => (await client.get('/vehicles/broken')).data.data,
    { refetchInterval: 15000 }
  )

  const { data: historyVehicles = [] } = useQuery<Vehicle[]>(
    ['all-broken-history'],
    async () => (await client.get('/vehicles/breakdown-history')).data.data,
  )

  const topBreakdowns = useMemo(() => {
    const now = new Date()
    const yearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
    const counts: { id: number; adminNumber: string; type: string; vehicleType?: string; entityName: string; entityId: number; count: number; breakdowns: Breakdown[] }[] = []
    historyVehicles.forEach(v => {
      const recent = v.breakdowns.filter(b => new Date(b.breakdownDate) >= yearAgo)
      if (recent.length > 0) {
        counts.push({
          id: v.id,
          adminNumber: v.adminNumber,
          type: v.type,
          vehicleType: v.vehicleType,
          entityName: v.entity?.name || v.securityUnit || 'أخرى',
          entityId: v.entityId,
          count: recent.length,
          breakdowns: recent,
        })
      }
    })
    return counts.sort((a, b) => b.count - a.count).slice(0, 10)
  }, [historyVehicles])

  const groupedByEntity = useMemo(() => {
    const map = new Map<string, Vehicle[]>()
    vehicles.forEach(v => {
      const key = v.entity?.name || v.securityUnit || 'أخرى'
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(v)
    })
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length)
  }, [vehicles])

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            العودة إلى لوحة التحكم
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-destructive" />
            جميع الوسائل المعطبة
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {vehicles.length} وسيلة معطلة حالياً — مجمعة حسب الوحدات والجهات
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* ── Top Breakdowns Stats ── */}
          {topBreakdowns.length > 0 && (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-3 bg-muted/30 border-b border-border">
                <TrendingUp className="w-4 h-4 text-destructive" />
                <h3 className="font-semibold text-foreground">الأكثر تعطبا خلال السنة الفارطة</h3>
                <span className="mr-auto text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                  {topBreakdowns.reduce((s, v) => s + v.count, 0)} تعطبة مسجلة
                </span>
              </div>
              <div className="p-5">
                <div className="space-y-3">
                  {topBreakdowns.map((v, idx) => {
                    const maxCount = topBreakdowns[0].count
                    const barWidth = maxCount > 0 ? (v.count / maxCount) * 100 : 0
                    return (
                      <div key={v.id} className="flex items-center gap-4">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          idx === 0 ? 'bg-amber-100 text-amber-700 ring-2 ring-amber-300' :
                          idx === 1 ? 'bg-gray-100 text-gray-600 ring-2 ring-gray-300' :
                          idx === 2 ? 'bg-orange-100 text-orange-700 ring-2 ring-orange-300' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono font-semibold text-sm text-foreground">{v.adminNumber}</span>
                              <span className="text-xs text-muted-foreground truncate">{v.type}{v.vehicleType ? ` (${v.vehicleType})` : ''}</span>
                            </div>
                            <span className="text-sm font-bold text-destructive shrink-0">{v.count}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className="h-full rounded-full bg-destructive transition-all" style={{ width: `${barWidth}%` }} />
                            </div>
                            <span className="text-[11px] text-muted-foreground">{v.entityName}</span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {vehicles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 opacity-50" />
              <p className="text-lg font-medium text-emerald-600">جميع الوسائل بحالة جيدة</p>
              <p className="text-sm">لا توجد وسائل معطلة حالياً</p>
            </div>
          ) : (
        <div className="space-y-4">
          {groupedByEntity.map(([entityName, entityVehicles]) => (
            <div key={entityName} className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-3 bg-muted/30 border-b border-border">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-foreground">{entityName}</h3>
                <span className="mr-auto text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                  {entityVehicles.length} وسيلة معطلة
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/20">
                      <th className="text-right px-4 py-2.5 text-xs font-medium text-muted-foreground">الرقم الإداري</th>
                      <th className="text-right px-4 py-2.5 text-xs font-medium text-muted-foreground">النوع</th>
                      <th className="text-right px-4 py-2.5 text-xs font-medium text-muted-foreground">نوع العطب</th>
                      <th className="text-right px-4 py-2.5 text-xs font-medium text-muted-foreground">تاريخ التعطب</th>
                      <th className="text-right px-4 py-2.5 text-xs font-medium text-muted-foreground">رقم البرقية</th>
                      <th className="text-right px-4 py-2.5 text-xs font-medium text-muted-foreground">الوقود</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {entityVehicles.map(v => (
                      <tr key={v.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-3">
                          <span className="font-mono font-semibold text-foreground">{v.adminNumber}</span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {v.type}
                          {v.vehicleType && <span className="text-xs mr-1">({v.vehicleType})</span>}
                        </td>
                        <td className="px-4 py-3">
                          {v.breakdownType ? (
                            <span className="inline-flex items-center rounded-md bg-destructive/10 text-destructive px-2 py-0.5 text-xs font-medium">
                              {v.breakdownType}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {v.breakdownDate ? (
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="w-3 h-3" />
                              {new Date(v.breakdownDate).toLocaleDateString('ar-TN')}
                            </span>
                          ) : '—'}
                        </td>
                        <td className="px-4 py-3">
                          {v.breakdownRef ? (
                            <span className="font-mono text-xs text-muted-foreground">{v.breakdownRef}</span>
                          ) : '—'}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">{v.fuelType}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
