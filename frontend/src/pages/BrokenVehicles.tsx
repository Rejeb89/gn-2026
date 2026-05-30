import React, { useContext, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import client from '../services/client'
import { AuthContext } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { Car, AlertTriangle, Building2, ArrowLeft, CalendarDays, Hash, CheckCircle2, Wrench } from 'lucide-react'

interface Entity { id: number; name: string; category?: string }
interface Breakdown {
  id: number
  breakdownDate: string
  breakdownRef?: string | null
  breakdownType?: string | null
  repairDate?: string | null
  notes?: string | null
  createdAt: string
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
  notes?: string
  breakdowns: Breakdown[]
}

export default function BrokenVehicles() {
  const navigate = useNavigate()
  const { user } = useContext(AuthContext)

  const { data: vehicles = [], isLoading } = useQuery<Vehicle[]>(
    ['vehicles-breakdown-history'],
    async () => (await client.get('/vehicles/breakdown-history')).data.data,
    { refetchInterval: 20000 }
  )

  const stats = useMemo(() => {
    let allBreakdowns = 0
    let activeBreakdowns = 0
    let repairedThisMonth = 0
    const now = new Date()
    vehicles.forEach(v => {
      allBreakdowns += v.breakdowns.length
      if (v.status === 'BROKEN') activeBreakdowns++
      v.breakdowns.forEach(b => {
        if (b.repairDate) {
          const d = new Date(b.repairDate)
          if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) repairedThisMonth++
        }
      })
    })
    return { allBreakdowns, activeBreakdowns, repairedThisMonth, vehiclesWithHistory: vehicles.length }
  }, [vehicles])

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
            onClick={() => navigate('/vehicles')}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            العودة إلى الوسائل
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-destructive" />
            سجل تعطبات الوسائل
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            السجل الكامل لجميع أعطال الوسائل مع تواريخ التعطب والإصلاح
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-border bg-card px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4 text-destructive" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{stats.activeBreakdowns}</p>
            <p className="text-xs text-muted-foreground">معطلة حالياً</p>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
            <Car className="w-4 h-4 text-muted-foreground" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{stats.vehiclesWithHistory}</p>
            <p className="text-xs text-muted-foreground">وسيلة لها سجل تعطبات</p>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{stats.repairedThisMonth}</p>
            <p className="text-xs text-muted-foreground">تم إصلاحها هذا الشهر</p>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
            <Wrench className="w-4 h-4 text-orange-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{stats.allBreakdowns}</p>
            <p className="text-xs text-muted-foreground">إجمالي التعطبات المسجلة</p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : vehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 opacity-50" />
          <p className="text-lg font-medium text-emerald-600">لا يوجد سجل تعطبات</p>
          <p className="text-sm">لم تسجل أي أعطال للوسائل بعد</p>
          <button
            onClick={() => navigate('/vehicles')}
            className="text-primary text-sm hover:underline flex items-center gap-1 mt-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> العودة إلى قائمة الوسائل
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByEntity.map(([entityName, entityVehicles]) => (
            <div key={entityName} className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-3 bg-muted/30 border-b border-border">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-semibold text-foreground">{entityName}</h3>
                <span className="mr-auto text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                  {entityVehicles.length} وسيلة · {entityVehicles.reduce((s, v) => s + v.breakdowns.length, 0)} تعطبة
                </span>
              </div>
              <div className="divide-y divide-border">
                {entityVehicles.map(v => (
                  <div key={v.id} className="p-5 hover:bg-muted/20 transition-colors">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-foreground text-base">{v.type}</span>
                          {v.vehicleType && (
                            <span className="text-sm text-muted-foreground">({v.vehicleType})</span>
                          )}
                          {v.status === 'BROKEN' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-destructive/10 text-destructive text-xs font-medium">
                              <AlertTriangle className="w-3 h-3" />معطلة حالياً
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium">
                              <CheckCircle2 className="w-3 h-3" />صالحة
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Hash className="w-3.5 h-3.5" />
                          <span className="font-mono font-semibold">{v.adminNumber}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mr-6 pr-4 space-y-0">
                      {v.breakdowns.map((b, idx) => {
                        const isLast = idx === v.breakdowns.length - 1
                        return (
                          <div key={b.id} className="relative pb-4 last:pb-0">
                            {!isLast && (
                              <div className="absolute right-[-13px] top-3 bottom-0 w-0.5 bg-border" />
                            )}
                            <div className="flex items-start gap-3">
                              <div className={`relative z-10 mt-1.5 w-3 h-3 rounded-full shrink-0 ring-2 ring-background ${
                                b.repairDate
                                  ? 'bg-emerald-500'
                                  : 'bg-destructive'
                              }`} />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-semibold text-muted-foreground">
                                    {new Date(b.breakdownDate).toLocaleDateString('ar-TN', {
                                      year: 'numeric', month: 'long', day: 'numeric'
                                    })}
                                  </span>
                                  {b.repairDate && (
                                    <>
                                      <span className="text-xs text-muted-foreground">←</span>
                                      <span className="text-xs font-semibold text-emerald-600">
                                        تم الإصلاح: {new Date(b.repairDate).toLocaleDateString('ar-TN', {
                                          year: 'numeric', month: 'long', day: 'numeric'
                                        })}
                                      </span>
                                    </>
                                  )}
                                  {!b.repairDate && (
                                    <span className="text-xs font-medium text-destructive">لم يتم الإصلاح بعد</span>
                                  )}
                                </div>
                                <div className="mt-1 space-y-1">
                                  {b.breakdownType && (
                                    <p className="text-sm text-foreground">
                                      <span className="text-muted-foreground">نوع العطب:</span> {b.breakdownType}
                                    </p>
                                  )}
                                  {b.breakdownRef && (
                                    <p className="text-sm text-muted-foreground">
                                      برقية: <span className="font-mono">{b.breakdownRef}</span>
                                    </p>
                                  )}
                                  {b.notes && (
                                    <p className="text-sm text-muted-foreground">{b.notes}</p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
