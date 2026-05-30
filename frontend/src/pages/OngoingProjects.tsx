import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import client from '../services/client'
import {
  HardHat, Search, DollarSign, CalendarDays, Building2,
  BadgePercent, FileText, Hammer, BookOpen, CheckCircle2,
  AlertTriangle, BarChart3
} from 'lucide-react'

interface EntityOption { id: number; name: string }

interface Project {
  id: number
  name: string
  type: 'CONSTRUCTION' | 'DEVELOPMENT' | 'PROTECTION'
  status: 'STUDY' | 'WORK' | 'COMPLETED' | 'SUSPENDED'
  entityId: number
  entity: EntityOption
  progress: number
  budget: number
  budgetYear: number
  extraBudget?: number
  extraBudgetYear?: number
  startDate?: string
  expectedEndDate?: string
  notes?: string
}

const TYPE_LABELS: Record<string, string> = {
  CONSTRUCTION: 'بناء',
  DEVELOPMENT: 'تهيئة',
  PROTECTION: 'حماية وتسييج',
}
const STATUS_LABELS: Record<string, string> = {
  STUDY: 'طور الدراسات',
  WORK: 'طور الأشغال',
  COMPLETED: 'مكتمل',
  SUSPENDED: 'موقوف',
}
const STATUS_BADGE: Record<string, string> = {
  STUDY: 'bg-blue-100 text-blue-700 border border-blue-200',
  WORK: 'bg-green-100 text-green-700 border border-green-200',
  COMPLETED: 'bg-slate-100 text-slate-600 border border-slate-200',
  SUSPENDED: 'bg-red-100 text-red-600 border border-red-200',
}
const TYPE_BAR: Record<string, string> = {
  CONSTRUCTION: 'bg-orange-500',
  DEVELOPMENT: 'bg-violet-500',
  PROTECTION: 'bg-teal-500',
}
const PROGRESS_BAR = (p: number) => {
  if (p >= 100) return 'bg-emerald-500'
  if (p >= 60) return 'bg-blue-500'
  if (p >= 30) return 'bg-amber-400'
  return 'bg-red-400'
}

export default function OngoingProjects() {
  const [search, setSearch] = useState('')

  const { data: projects = [], isLoading } = useQuery<Project[]>({
    queryKey: ['projects-ongoing'],
    queryFn: async () => {
      const res = await client.get('/projects')
      return (res.data.data as Project[]).filter(
        p => p.status === 'WORK' || p.status === 'STUDY'
      )
    },
  })

  const filtered = useMemo(() => {
    if (!search.trim()) return projects
    const q = search.toLowerCase()
    return projects.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.entity?.name?.toLowerCase().includes(q) ||
      (p.notes || '').toLowerCase().includes(q)
    )
  }, [projects, search])

  const inWork = projects.filter(p => p.status === 'WORK').length
  const inStudy = projects.filter(p => p.status === 'STUDY').length
  const avgProgress = projects.length
    ? Math.round(projects.reduce((s, p) => s + (p.progress || 0), 0) / projects.length)
    : 0

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">المشاريع الجارية</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            جميع المشاريع في طور الإنجاز أو الدراسة — {projects.length} مشروع
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'إجمالي المشاريع', v: projects.length, color: 'from-teal-500 to-cyan-600', icon: <HardHat className="w-4 h-4" /> },
          { label: 'طور الأشغال', v: inWork, color: 'from-green-500 to-emerald-600', icon: <Hammer className="w-4 h-4" /> },
          { label: 'طور الدراسات', v: inStudy, color: 'from-blue-500 to-indigo-600', icon: <BookOpen className="w-4 h-4" /> },
          { label: 'متوسط الإنجاز', v: `${avgProgress}%`, color: 'from-amber-500 to-orange-600', icon: <BarChart3 className="w-4 h-4" /> },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
            <div className={`p-2 bg-gradient-to-br ${s.color} rounded-lg text-white shrink-0`}>{s.icon}</div>
            <div><p className="text-xl font-extrabold text-foreground">{s.v}</p><p className="text-[11px] text-muted-foreground">{s.label}</p></div>
          </div>
        ))}
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <input
          type="text"
          placeholder="ابحث عن مشروع..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pr-9 pl-3 py-2 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24 text-muted-foreground">جارٍ التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
          <HardHat className="w-12 h-12 opacity-30 mb-3" />
          <p className="font-medium">{search ? 'لا توجد نتائج للبحث' : 'لا توجد مشاريع جارية'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(p => (
            <div key={p.id} className="rounded-xl border border-border bg-card overflow-hidden">
              <div className={`h-1 w-full ${TYPE_BAR[p.type] ?? 'bg-primary'}`} />
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_BADGE[p.status]} mb-1`}>
                      {p.status === 'WORK' ? <Hammer className="w-3 h-3" /> : <BookOpen className="w-3 h-3" />}
                      {STATUS_LABELS[p.status]}
                    </span>
                    <p className="font-bold text-foreground text-sm mt-1">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {TYPE_LABELS[p.type]} {p.entity?.name ? <>&mdash; {p.entity.name}</> : ''}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-muted-foreground">نسبة الإنجاز</span>
                    <span className="font-bold text-foreground">{p.progress}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div className={`h-2 rounded-full ${PROGRESS_BAR(p.progress)}`} style={{ width: `${p.progress}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-muted/50 px-3 py-2">
                    <p className="text-muted-foreground">الاعتماد</p>
                    <p className="font-bold text-foreground">{p.budget?.toLocaleString('ar-TN') || '—'} <span className="font-normal">د.ت</span></p>
                    <p className="text-muted-foreground">{p.budgetYear || '—'}</p>
                  </div>
                  {p.extraBudget ? (
                    <div className="rounded-lg bg-amber-50 border border-amber-100 px-3 py-2">
                      <p className="text-amber-700">اعتماد إضافي</p>
                      <p className="font-bold text-amber-800">{p.extraBudget?.toLocaleString('ar-TN')} <span className="font-normal">د.ت</span></p>
                      {p.extraBudgetYear && <p className="text-amber-600">{p.extraBudgetYear}</p>}
                    </div>
                  ) : (
                    <div className="rounded-lg bg-muted/50 px-3 py-2">
                      <p className="text-muted-foreground">السنة</p>
                      <p className="font-bold text-foreground">{p.budgetYear || '—'}</p>
                    </div>
                  )}
                </div>

                {(p.startDate || p.expectedEndDate) && (
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {p.startDate && <span><CalendarDays className="w-3 h-3 inline ml-1" />{new Date(p.startDate).toLocaleDateString('ar-TN')}</span>}
                    {p.expectedEndDate && <span><CalendarDays className="w-3 h-3 inline ml-1" />{new Date(p.expectedEndDate).toLocaleDateString('ar-TN')}</span>}
                  </div>
                )}

                {p.notes && (
                  <p className="text-xs text-muted-foreground border-t border-dashed border-border pt-2 line-clamp-2">
                    <FileText className="w-3 h-3 inline ml-1" />{p.notes}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
