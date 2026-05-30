import { useState, useContext, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import client from '../services/client'
import { AuthContext } from '../context/AuthContext'
import {
  ArrowRight, Landmark, ChevronDown, ChevronUp, Save, Printer,
  MapPin, Calendar, Building2, Ruler, Layers, Hash, CheckCircle2,
  Car, Warehouse, TreePine, Users, Camera, Shield, Fence, DoorOpen,
  Scale, AlertTriangle, RefreshCw
} from 'lucide-react'

interface PropertyData {
  parcelNumber?: string
  ownerEntity?: string
  administrativeDependency?: string
  acquisitionDate?: string
  geographicLocation?: string
  coordinates?: string
  totalArea?: number | null
  floorCount?: number | null
  officeCount?: number | null
  constructionYear?: number | null
  buildingCondition?: string
  usingEntity?: string
  exploitationStartDate?: string
  propertyManager?: string
  garageParkingSpots?: string
  warehouses?: string
  greenSpaces?: string
  citizenSpace?: string
  surveillanceCameras?: string
  specialSystems?: string
  fenceStatus?: string
  detentionRoomCount?: number | null
  detentionRoomsCompliant?: boolean | null
  propertyDispositionNature?: string
  hasLegalDisputes?: boolean | null
}

const EMPTY_FORM: PropertyData = {
  parcelNumber: '', ownerEntity: '', administrativeDependency: '', acquisitionDate: '',
  geographicLocation: '', coordinates: '', totalArea: null, floorCount: null,
  officeCount: null, constructionYear: null, buildingCondition: '',
  usingEntity: '', exploitationStartDate: '', propertyManager: '',
  garageParkingSpots: '', warehouses: '', greenSpaces: '', citizenSpace: '',
  surveillanceCameras: '', specialSystems: '', fenceStatus: '',
  detentionRoomCount: null, detentionRoomsCompliant: null,
  propertyDispositionNature: '', hasLegalDisputes: null,
}

function SectionCard({ title, icon, defaultOpen, children }: { title: string; icon: React.ReactNode; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen !== false)
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <button type="button" onClick={() => setOpen(v => !v)} className="w-full flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">{icon}</div>
          <h2 className="text-base font-bold text-foreground">{title}</h2>
        </div>
        {open ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
      </button>
      {open && <div className="p-4 pt-0 border-t border-border space-y-4">{children}</div>}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-foreground mb-1">{label}</label>
      {children}
    </div>
  )
}

function Input({ value, onChange, placeholder, type = 'text', disabled }: { value?: string; onChange: (v: string) => void; placeholder?: string; type?: string; disabled?: boolean }) {
  return (
    <input
      type={type}
      value={value || ''}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring ${disabled ? 'bg-muted/40 text-muted-foreground cursor-not-allowed border-dashed' : 'border-input bg-background'}`}
    />
  )
}

function Select({ value, onChange, options, disabled }: { value?: string; onChange: (v: string) => void; options: { value: string; label: string }[]; disabled?: boolean }) {
  return (
    <select
      value={value || ''}
      onChange={e => onChange(e.target.value)}
      disabled={disabled}
      className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring ${disabled ? 'bg-muted/40 text-muted-foreground cursor-not-allowed border-dashed' : 'border-input bg-background'}`}
    >
      <option value="">-- اختر --</option>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
}

function NumberInput({ value, onChange, placeholder, disabled }: { value?: number | null; onChange: (v: number | null) => void; placeholder?: string; disabled?: boolean }) {
  return (
    <input
      type="number"
      value={value ?? ''}
      onChange={e => onChange(e.target.value ? Number(e.target.value) : null)}
      placeholder={placeholder}
      disabled={disabled}
      className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring ${disabled ? 'bg-muted/40 text-muted-foreground cursor-not-allowed border-dashed' : 'border-input bg-background'}`}
    />
  )
}

export default function PropertyStatus() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { user } = useContext(AuthContext)
  const printRef = useRef<HTMLDivElement>(null)
  const canEdit = user?.role === 'ADMIN' || user?.role === 'SECTION_CHIEF'

  const [form, setForm] = useState<PropertyData>({ ...EMPTY_FORM })
  const [editing, setEditing] = useState(false)

  const { data: entity, isLoading: entityLoading } = useQuery({
    queryKey: [`entity-${id}`],
    queryFn: async () => { const res = await client.get(`/entities/${id}`); return res.data.data },
    enabled: !!id,
  })

  const { data: existing, isLoading: propLoading } = useQuery({
    queryKey: [`property-${id}`],
    queryFn: async () => {
      const res = await client.get(`/properties/entity/${id}`)
      if (res.data.data) {
        const d = res.data.data as any
        setForm({
          parcelNumber: d.parcelNumber || '',
          ownerEntity: d.ownerEntity || '',
          administrativeDependency: d.administrativeDependency || '',
          acquisitionDate: d.acquisitionDate ? d.acquisitionDate.slice(0, 10) : '',
          geographicLocation: d.geographicLocation || '',
          coordinates: d.coordinates || '',
          totalArea: d.totalArea ?? null,
          floorCount: d.floorCount ?? null,
          officeCount: d.officeCount ?? null,
          constructionYear: d.constructionYear ?? null,
          buildingCondition: d.buildingCondition || '',
          usingEntity: d.usingEntity || '',
          exploitationStartDate: d.exploitationStartDate ? d.exploitationStartDate.slice(0, 10) : '',
          propertyManager: d.propertyManager || '',
          garageParkingSpots: d.garageParkingSpots || '',
          warehouses: d.warehouses || '',
          greenSpaces: d.greenSpaces || '',
          citizenSpace: d.citizenSpace || '',
          surveillanceCameras: d.surveillanceCameras || '',
          specialSystems: d.specialSystems || '',
          fenceStatus: d.fenceStatus || '',
          detentionRoomCount: d.detentionRoomCount ?? null,
          detentionRoomsCompliant: d.detentionRoomsCompliant ?? null,
          propertyDispositionNature: d.propertyDispositionNature || '',
          hasLegalDisputes: d.hasLegalDisputes ?? null,
        })
        setEditing(false)
      } else {
        setEditing(true)
      }
      return res.data.data
    },
    enabled: !!id,
  })

  const saveMutation = useMutation({
    mutationFn: async (data: PropertyData) => {
      const res = await client.post(`/properties/entity/${id}`, data)
      return res.data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [`property-${id}`] })
      alert('تم حفظ البيانات بنجاح')
    },
    onError: (err: any) => {
      alert(err?.response?.data?.error || 'خطأ في حفظ البيانات')
    },
  })

  const handleSave = () => {
    saveMutation.mutate(form)
  }

  const handlePrint = async () => {
    const el = document.getElementById('property-print-area')
    if (!el) return
    const { jsPDF } = await import('jspdf')
    const html2canvas = (await import('html2canvas')).default
    const canvas = await html2canvas(el, { scale: 2, useCORS: true })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pdfW = pdf.internal.pageSize.getWidth()
    const pdfH = (canvas.height * pdfW) / canvas.width
    let heightLeft = pdfH
    let position = 0
    const pageHeight = pdf.internal.pageSize.getHeight()
    pdf.addImage(imgData, 'PNG', 0, position, pdfW, pdfH)
    heightLeft -= pageHeight
    while (heightLeft > 0) {
      position = heightLeft - pdfH
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', 0, position, pdfW, pdfH)
      heightLeft -= pageHeight
    }
    pdf.save(`الوضعية-العقارية-${entity?.name || id}.pdf`)
  }

  const update = (key: keyof PropertyData, value: any) => setForm(prev => ({ ...prev, [key]: value }))

  if (entityLoading || propLoading) {
    return <div className="min-h-screen bg-background px-6 py-8 flex items-center justify-center" dir="rtl">جاري التحميل...</div>
  }

  if (!entity) {
    return (
      <div className="min-h-screen bg-background px-6 py-8" dir="rtl">
        <div className="text-center py-10">
          <p className="text-destructive mb-2">لم يتم العثور على الجهة</p>
          <button onClick={() => navigate(-1)} className="text-blue-600 hover:underline">العودة</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background px-6 py-8" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="text-primary hover:text-primary/80">
              <ArrowRight className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Landmark className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">الوضعية العقارية</h1>
                <p className="text-sm text-muted-foreground">{entity.name}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {canEdit && !editing && (
              <button onClick={() => setEditing(true)} className="flex items-center gap-2 border border-border bg-card rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors">
                <RefreshCw className="w-4 h-4" />
                تعديل
              </button>
            )}
            {canEdit && editing && (
              <button onClick={handleSave} disabled={saveMutation.isPending} className="flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-primary/90 transition-colors shadow-sm">
                <Save className="w-4 h-4" />
                {saveMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
              </button>
            )}
            <button onClick={handlePrint} className="flex items-center gap-2 border border-border bg-card rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors">
              <Printer className="w-4 h-4" />
              طباعة
            </button>
          </div>
        </div>

        {/* Print Area */}
        <div id="property-print-area" ref={printRef} className="space-y-4">
          {/* ====== القسم 1 ====== */}
          <SectionCard title="البيانات الأساسية للعقار" icon={<MapPin className="w-4 h-4 text-primary" />}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="رقم الرسم العقاري">
                <Input value={form.parcelNumber} onChange={v => update('parcelNumber', v)} placeholder="رقم الرسم العقاري" disabled={!editing} />
              </Field>
              <Field label="الجهة المالكة">
                <Input value={form.ownerEntity} onChange={v => update('ownerEntity', v)} placeholder="اسم الجهة المالكة" disabled={!editing} />
              </Field>
              <Field label="طبيعة التبعية الإدارية">
                <Select value={form.administrativeDependency} onChange={v => update('administrativeDependency', v)} disabled={!editing} options={[
                  { value: 'ملكية دولة', label: 'ملكية دولة' },
                  { value: 'ملكية خاصة للدولة', label: 'ملكية خاصة للدولة' },
                  { value: 'كراء', label: 'كراء' },
                ]} />
              </Field>
              <Field label="تاريخ الاستحواذ">
                <Input type="date" value={form.acquisitionDate} onChange={v => update('acquisitionDate', v)} disabled={!editing} />
              </Field>
              <Field label="الموقع الجغرافي">
                <Input value={form.geographicLocation} onChange={v => update('geographicLocation', v)} placeholder="الموقع الجغرافي" disabled={!editing} />
              </Field>
              <Field label="الإحداثيات على الخريطة">
                <Input value={form.coordinates} onChange={v => update('coordinates', v)} placeholder="مثال: 36.8995, 10.1893" disabled={!editing} />
              </Field>
            </div>
          </SectionCard>

          {/* ====== القسم 2 ====== */}
          <SectionCard title="البيانات التقنية" icon={<Ruler className="w-4 h-4 text-primary" />}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="المساحة الإجمالية (م²)">
                <NumberInput value={form.totalArea} onChange={v => update('totalArea', v)} placeholder="المساحة بالمتر المربع" disabled={!editing} />
              </Field>
              <Field label="عدد الطوابق">
                <NumberInput value={form.floorCount} onChange={v => update('floorCount', v)} placeholder="عدد الطوابق" disabled={!editing} />
              </Field>
              <Field label="عدد المكاتب">
                <NumberInput value={form.officeCount} onChange={v => update('officeCount', v)} placeholder="عدد المكاتب" disabled={!editing} />
              </Field>
              <Field label="سنة البناء">
                <NumberInput value={form.constructionYear} onChange={v => update('constructionYear', v)} placeholder="مثال: 2010" disabled={!editing} />
              </Field>
              <Field label="حالة البناية">
                <Select value={form.buildingCondition} onChange={v => update('buildingCondition', v)} disabled={!editing} options={[
                  { value: 'ممتازة', label: 'ممتازة' },
                  { value: 'جيدة', label: 'جيدة' },
                  { value: 'تحتاج صيانة', label: 'تحتاج صيانة' },
                  { value: 'متدهورة', label: 'متدهورة' },
                ]} />
              </Field>
            </div>
          </SectionCard>

          {/* ====== القسم 3 ====== */}
          <SectionCard title="بيانات المقر الأمني" icon={<Building2 className="w-4 h-4 text-primary" />}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="الجهة المستغلة">
                <Input value={form.usingEntity} onChange={v => update('usingEntity', v)} placeholder="اسم الجهة المستغلة" disabled={!editing} />
              </Field>
              <Field label="تاريخ بداية الاستغلال">
                <Input type="date" value={form.exploitationStartDate} onChange={v => update('exploitationStartDate', v)} disabled={!editing} />
              </Field>
              <Field label="هوية المسؤول عن العقار">
                <Input value={form.propertyManager} onChange={v => update('propertyManager', v)} placeholder="الاسم والرتبة" disabled={!editing} />
              </Field>
            </div>
          </SectionCard>

          {/* ====== القسم 4 ====== */}
          <SectionCard title="الملحقات والتجهيزات" icon={<Layers className="w-4 h-4 text-primary" />}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="المرآب وعدد أماكن الوقوف">
                <Input value={form.garageParkingSpots} onChange={v => update('garageParkingSpots', v)} placeholder="وصف المرآب وعدد الأماكن" disabled={!editing} />
              </Field>
              <Field label="المخازن والمستودعات">
                <Input value={form.warehouses} onChange={v => update('warehouses', v)} placeholder="وصف المخازن والمستودعات" disabled={!editing} />
              </Field>
              <Field label="المساحات الخضراء">
                <Input value={form.greenSpaces} onChange={v => update('greenSpaces', v)} placeholder="وصف المساحات الخضراء" disabled={!editing} />
              </Field>
              <Field label="فضاء المواطن">
                <Input value={form.citizenSpace} onChange={v => update('citizenSpace', v)} placeholder="وصف فضاء المواطن" disabled={!editing} />
              </Field>
              <Field label="كاميرات مراقبة">
                <Input value={form.surveillanceCameras} onChange={v => update('surveillanceCameras', v)} placeholder="عدد الكاميرات ونوعها" disabled={!editing} />
              </Field>
              <Field label="المنظومات الخاصة">
                <Input value={form.specialSystems} onChange={v => update('specialSystems', v)} placeholder="وصف المنظومات الخاصة" disabled={!editing} />
              </Field>
              <Field label="حالة السياج والتحصينات">
                <Input value={form.fenceStatus} onChange={v => update('fenceStatus', v)} placeholder="وصف حالة السياج" disabled={!editing} />
              </Field>
              <Field label="عدد بيوت الاحتفاظ">
                <NumberInput value={form.detentionRoomCount} onChange={v => update('detentionRoomCount', v)} placeholder="عدد بيوت الاحتفاظ" disabled={!editing} />
              </Field>
              <Field label="بيوت الاحتفاظ مطابقة للمواصفات">
                <Select value={form.detentionRoomsCompliant === true ? 'true' : form.detentionRoomsCompliant === false ? 'false' : ''} onChange={v => update('detentionRoomsCompliant', v === '' ? null : v === 'true')} disabled={!editing} options={[
                  { value: 'true', label: 'نعم' },
                  { value: 'false', label: 'لا' },
                ]} />
              </Field>
            </div>
          </SectionCard>

          {/* ====== القسم 5 ====== */}
          <SectionCard title="الوضعية القانونية والمالية" icon={<Scale className="w-4 h-4 text-primary" />}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="طبيعة التصرف في العقار">
                <Input value={form.propertyDispositionNature} onChange={v => update('propertyDispositionNature', v)} placeholder="وصف طبيعة التصرف" disabled={!editing} />
              </Field>
              <Field label="وجود نزاعات قانونية">
                <Select value={form.hasLegalDisputes === true ? 'true' : form.hasLegalDisputes === false ? 'false' : ''} onChange={v => update('hasLegalDisputes', v === '' ? null : v === 'true')} disabled={!editing} options={[
                  { value: 'true', label: 'نعم' },
                  { value: 'false', label: 'لا' },
                ]} />
              </Field>
            </div>
          </SectionCard>
        </div>

        {/* Bottom actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {canEdit && !editing && (
            <button onClick={() => setEditing(true)} className="flex items-center gap-2 border border-border bg-card rounded-lg px-6 py-3 text-sm font-medium hover:bg-muted transition-colors">
              <RefreshCw className="w-4 h-4" />
              تعديل
            </button>
          )}
          {canEdit && editing && (
            <button onClick={handleSave} disabled={saveMutation.isPending} className="flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-6 py-3 text-sm font-medium hover:bg-primary/90 transition-colors shadow-sm">
              <Save className="w-4 h-4" />
              {saveMutation.isPending ? 'جاري الحفظ...' : 'حفظ البيانات'}
            </button>
          )}
          <button onClick={handlePrint} className="flex items-center gap-2 border border-border bg-card rounded-lg px-6 py-3 text-sm font-medium hover:bg-muted transition-colors">
            <Printer className="w-4 h-4" />
            طباعة
          </button>
        </div>
      </div>
    </div>
  )
}
