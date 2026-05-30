const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()
const pw = bcrypt.hashSync('user123', 10)
const adminPw = bcrypt.hashSync('admin123', 10)

const REGIONS = [
  { name: 'تونس الكبرى', label: 'إقليم تونس الكبرى' },
  { name: 'الشمال الشرقي', label: 'إقليم الشمال الشرقي' },
  { name: 'الشمال الغربي', label: 'إقليم الشمال الغربي' },
  { name: 'الوسط الشرقي', label: 'إقليم الوسط الشرقي' },
  { name: 'الوسط الغربي', label: 'إقليم الوسط الغربي' },
  { name: 'الجنوب الشرقي', label: 'إقليم الجنوب الشرقي' },
  { name: 'الجنوب الغربي', label: 'إقليم الجنوب الغربي' },
]

const SECURITY_UNITS = [
  { name: 'الإدارة العامة للحرس الوطني', regionIdx: 0 },
  { name: 'مركز الحرس الوطني بأريانة',   regionIdx: 0 },
  { name: 'مركز الحرس الوطني ببن عروس',  regionIdx: 0 },
  { name: 'مركز الحرس الوطني بمنوبة',    regionIdx: 0 },
  { name: 'فرقة الأبحاث بتونس',           regionIdx: 0 },
  { name: 'مركز الحرس الوطني بنابل',     regionIdx: 1 },
  { name: 'مركز الحرس الوطني بزغوان',    regionIdx: 1 },
  { name: 'مركز الحرس الوطني ببنزرت',    regionIdx: 1 },
  { name: 'مركز الحرس الوطني بباجة',     regionIdx: 2 },
  { name: 'مركز الحرس الوطني بجندوبة',   regionIdx: 2 },
  { name: 'مركز الحرس الوطني بالكاف',    regionIdx: 2 },
  { name: 'مركز الحرس الوطني بسوسة',     regionIdx: 3 },
  { name: 'مركز الحرس الوطني بالمنستير', regionIdx: 3 },
  { name: 'مركز الحرس الوطني بصفاقس',    regionIdx: 3 },
  { name: 'مركز الحرس الوطني بالمهدية',  regionIdx: 3 },
  { name: 'مركز الحرس الوطني بالقيروان',  regionIdx: 4 },
  { name: 'مركز الحرس الوطني بالقصرين',   regionIdx: 4 },
  { name: 'مركز الحرس الوطني بسيدي بوزيد', regionIdx: 4 },
  { name: 'مركز الحرس الوطني بقابس',     regionIdx: 5 },
  { name: 'مركز الحرس الوطني بمدنين',    regionIdx: 5 },
  { name: 'مركز الحرس الوطني بتطاوين',   regionIdx: 5 },
  { name: 'مركز الحرس الوطني بقفصة',     regionIdx: 6 },
  { name: 'مركز الحرس الوطني بتوزر',     regionIdx: 6 },
  { name: 'مركز الحرس الوطني بقبلي',     regionIdx: 6 },
]

const FIRST_NAMES = ['أحمد', 'محمد', 'علي', 'خالد', 'نور', 'سامي', 'لطفي', 'هاني', 'ماهر', 'أيمن',
  'فتحي', 'منصف', 'عبد السلام', 'كمال', 'رفيق', 'جمال', 'بسام', 'زياد', 'هشام', 'نبيل',
  'عادل', 'شكري', 'رضا', 'هادي', 'سفيان', 'عماد', 'حسام', 'أنور', 'مصطفى', 'توفيق',
  'الهادي', 'الطاهر', 'البشير', 'الصادق', 'المنصف', 'العربي', 'عبد القادر', 'عبد اللطيف', 'عبد المجيد', 'عبد الرؤوف']
const SURNAMES = ['بن سالم', 'العلوي', 'الفرشيشي', 'الجلاصي', 'الحبيب', 'السوسي', 'الماجري', 'العياري',
  'بن علي', 'الجربي', 'القسنطيني', 'بالحاج', 'بن عبد الله', 'الميساوي', 'التيمومي', 'الورتاني', 'المحمدي',
  'عبيد', 'الشرفي', 'النابلي', 'الغربي', 'المنوبي', 'الحرزي', 'الوافي', 'البجاوي', 'العمري',
  'الصفاقسي', 'العكرمي', 'الغرياني', 'الزغواني', 'السلامي', 'الدالي', 'بن سليمان', 'العياشي',
  'اللواتي', 'الفاهم', 'الشاهد', 'المنصر', 'بالقاسم', 'بن عمر']

const ITEM_CATEGORIES = {
  'إعلامية': [
    { n: 'حاسوب محمول', sku: 'LAP' },
    { n: 'حاسوب مكتبي', sku: 'PC' },
    { n: 'طابعة ليزر', sku: 'PRN' },
    { n: 'طابعة متعددة الوظائف', sku: 'MFP' },
    { n: 'شاشة عرض', sku: 'MON' },
    { n: 'جهاز عرض (بروجيكتور)', sku: 'PRJ' },
    { n: 'جهاز توجيه (راوتر)', sku: 'RTR' },
    { n: 'مبدل شبكي (سويتش)', sku: 'SWT' },
    { n: 'جهاز فاكس', sku: 'FAX' },
  ],
  'اتصالات': [
    { n: 'جهاز لاسلكي محمول', sku: 'WALK' },
    { n: 'جهاز لاسلكي ثابت', sku: 'FIXR' },
    { n: 'جهاز GPS', sku: 'GPS' },
    { n: 'هاتف ثابت', sku: 'PHN' },
    { n: 'جهاز إرسال', sku: 'XMIT' },
  ],
  'أمنية': [
    { n: 'كاميرا مراقبة داخلية', sku: 'CAM-IN' },
    { n: 'كاميرا مراقبة خارجية', sku: 'CAM-OUT' },
    { n: 'جهاز تسجيل DVR', sku: 'DVR' },
    { n: 'جهاز إنذار', sku: 'ALRM' },
    { n: 'بوابة أمنية', sku: 'GATE' },
    { n: 'ماسح ضوئي للجسم', sku: 'SCNR' },
  ],
  'تسليح': [
    { n: 'مسدس عيار 9 ملم', sku: 'GUN-9' },
    { n: 'بندقية', sku: 'RFL' },
    { n: 'صاعق كهربائي', sku: 'TASR' },
    { n: 'هراوة', sku: 'BATN' },
    { n: 'أصفاد', sku: 'CUFF' },
  ],
  'حماية': [
    { n: 'سترة واقية من الرصاص', sku: 'VEST' },
    { n: 'خوذة واقية', sku: 'HELM' },
    { n: 'دروع واقية', sku: 'SHLD' },
    { n: 'نظارات واقية', sku: 'GOGL' },
    { n: 'قفازات حماية', sku: 'GLOV' },
    { n: 'قناع غاز', sku: 'GMASK' },
  ],
  'ملابس': [
    { n: 'زي رسمي صيفي', sku: 'UNI-S' },
    { n: 'زي رسمي شتوي', sku: 'UNI-W' },
    { n: 'حذاء ميداني', sku: 'BOOT' },
    { n: 'حزام رسمي', sku: 'BLT' },
    { n: 'قبعة رسمية', sku: 'CAP' },
  ],
  'معدات': [
    { n: 'مولد كهربائي صغير', sku: 'GEN-S' },
    { n: 'مولد كهربائي كبير', sku: 'GEN-L' },
    { n: 'مكيف هواء', sku: 'AC' },
    { n: 'مصباح يدوي كشاف', sku: 'LMP' },
    { n: 'مضخة مياه', sku: 'PUMP' },
    { n: 'مروحة', sku: 'FAN' },
    { n: 'سخان مياه', sku: 'HTR' },
  ],
  'أثاث': [
    { n: 'طاولة مكتبية', sku: 'DESK' },
    { n: 'كرسي دوار', sku: 'CHR' },
    { n: 'خزانة معدنية', sku: 'CAB' },
    { n: 'رفوف تخزين', sku: 'SHELF' },
    { n: 'أريكة استقبال', sku: 'SOFA' },
  ],
  'سلامة': [
    { n: 'مطفأة حريق', sku: 'EXT' },
    { n: 'صندوق إسعافات أولية', sku: 'FIRST-AID' },
    { n: 'جهاز إنذار حريق', sku: 'FIRE-ALRM' },
    { n: 'لافتة طوارئ', sku: 'SIGN' },
  ],
  'قطع غيار': [
    { n: 'بطارية سيارة', sku: 'BAT' },
    { n: 'إطار مطاطي', sku: 'TIRE' },
    { n: 'مصباح سيارة', sku: 'CAR-LMP' },
    { n: 'زيت محرك', sku: 'OIL' },
    { n: 'ماء تبريد', sku: 'COOL' },
  ],
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }
function rng(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }

async function main() {
  console.log('🌱 بدء تعبئة البيانات الشاملة...\n')

  /* ───── المستخدمون ───── */
  console.log('📝 إنشاء المستخدمين...')
  const userDefs = [
    { email: 'admin@gn.tn', name: 'مسؤول النظام', role: 'ADMIN', personalNumber: 'ADMIN001', suIdx: 0, regionIdx: 0, pw: adminPw },
  ]
  let idx = 1
  // 2-3 SECTION_CHIEF per unit
  for (let su = 0; su < SECURITY_UNITS.length; su++) {
    const count = su < 5 ? 3 : 2
    for (let j = 0; j < count; j++) {
      const n = `${pick(FIRST_NAMES)} ${pick(SURNAMES)}`
      const num = String(idx).padStart(3, '0')
      userDefs.push({
        email: `section-chief-${num}@gn.tn`,
        name: n,
        role: 'SECTION_CHIEF',
        personalNumber: `SC${num}`,
        suIdx: su,
        regionIdx: SECURITY_UNITS[su].regionIdx,
        pw,
      })
      idx++
    }
  }
  // 2 USER per unit
  for (let su = 0; su < SECURITY_UNITS.length; su++) {
    for (let j = 0; j < 2; j++) {
      const n = `${pick(FIRST_NAMES)} ${pick(SURNAMES)}`
      const num = String(idx).padStart(3, '0')
      userDefs.push({
        email: `user-${num}@gn.tn`,
        name: n,
        role: 'USER',
        personalNumber: `USR${num}`,
        suIdx: su,
        regionIdx: SECURITY_UNITS[su].regionIdx,
        pw,
      })
      idx++
    }
  }
  // 1 REGION_CHIEF per region
  for (let ri = 0; ri < REGIONS.length; ri++) {
    const su = SECURITY_UNITS.findIndex(s => s.regionIdx === ri)
    const n = `${pick(FIRST_NAMES)} ${pick(SURNAMES)}`
    const num = String(idx).padStart(3, '0')
    userDefs.push({
      email: `region-chief-${num}@gn.tn`,
      name: n,
      role: 'REGION_CHIEF',
      personalNumber: `RC${num}`,
      suIdx: su >= 0 ? su : 0,
      regionIdx: ri,
      pw,
    })
    idx++
  }
  // 1 BATTALION_COMMANDER per 3 units
  for (let su = 0; su < SECURITY_UNITS.length; su += 3) {
    const n = `${pick(FIRST_NAMES)} ${pick(SURNAMES)}`
    const num = String(idx).padStart(3, '0')
    userDefs.push({
      email: `battalion-cmd-${num}@gn.tn`,
      name: n,
      role: 'BATTALION_COMMANDER',
      personalNumber: `BC${num}`,
      suIdx: su,
      regionIdx: SECURITY_UNITS[su].regionIdx,
      pw,
    })
    idx++
  }
  // 1 DISTRICT_MANAGER per region
  for (let ri = 0; ri < REGIONS.length; ri++) {
    const su = SECURITY_UNITS.findIndex(s => s.regionIdx === ri)
    const n = `${pick(FIRST_NAMES)} ${pick(SURNAMES)}`
    const num = String(idx).padStart(3, '0')
    userDefs.push({
      email: `district-mgr-${num}@gn.tn`,
      name: n,
      role: 'DISTRICT_MANAGER',
      personalNumber: `DM${num}`,
      suIdx: su >= 0 ? su : 0,
      regionIdx: ri,
      pw,
    })
    idx++
  }
  // 2 DEPARTMENT_MANAGER
  for (let j = 0; j < 2; j++) {
    const n = `${pick(FIRST_NAMES)} ${pick(SURNAMES)}`
    const num = String(idx).padStart(3, '0')
    userDefs.push({
      email: `dept-mgr-${num}@gn.tn`,
      name: n,
      role: 'DEPARTMENT_MANAGER',
      personalNumber: `DEPM${num}`,
      suIdx: 0,
      regionIdx: 0,
      pw,
    })
    idx++
  }
  // 2 ADMINISTRATION_HEAD
  for (let j = 0; j < 2; j++) {
    const n = `${pick(FIRST_NAMES)} ${pick(SURNAMES)}`
    const num = String(idx).padStart(3, '0')
    userDefs.push({
      email: `admin-head-${num}@gn.tn`,
      name: n,
      role: 'ADMINISTRATION_HEAD',
      personalNumber: `AH${num}`,
      suIdx: 0,
      regionIdx: 0,
      pw,
    })
    idx++
  }

  const createdUsers = []
  for (const u of userDefs) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email, name: u.name, password: u.pw, role: u.role,
        personalNumber: u.personalNumber,
        securityUnit: SECURITY_UNITS[u.suIdx].name,
        region: REGIONS[u.regionIdx].name,
      },
    })
    createdUsers.push(user)
  }
  console.log(`  ✓ ${userDefs.length} مستخدم`)

  /* ───── الجهات ───── */
  console.log('\n🏢 إنشاء الجهات...')
  const entityDefs = []
  // Suppliers
  const supplierNames = [
    'الشركة التونسية للتجهيزات المكتبية', 'المؤسسة الوطنية للتجهيزات الأمنية',
    'شركة اللوازم الطبية', 'معرض السيارات الإدارية', 'المورد العام للتجهيزات',
    'الشركة التونسية للطاقة', 'المؤسسة الصناعية للتجهيزات', 'شركة الخدمات اللوجستية',
    'المورد الفلاحي', 'الشركة التونسية للاتصالات', 'مخازن التجهيزات العامة', 'شركة الأثاث الإداري',
  ]
  for (const name of supplierNames) {
    entityDefs.push({ name, type: 'SUPPLIER', category: 'مزود', phone: `71${rng(100000, 999999)}` })
  }
  // Central administrations
  const adminNames = [
    'مديرية التجهيزات والممتلكات', 'مديرية اللوجستيك', 'مديرية الموارد البشرية',
    'مديرية الإعلامية', 'مديرية المالية', 'مديرية التدريب', 'مديرية العمليات',
  ]
  for (const name of adminNames) {
    entityDefs.push({
      name, type: 'BENEFICIARY', category: 'الادارات المركزية', phone: `72${rng(100000, 999999)}`,
      unitHead: `${pick(FIRST_NAMES)} ${pick(SURNAMES)}`,
      parentAdministration: 'الإدارة العامة للحرس الوطني',
    })
  }
  // Security units as entities
  for (const su of SECURITY_UNITS) {
    entityDefs.push({
      name: su.name, type: 'BENEFICIARY', category: 'الوحدات الأمنية', phone: `73${rng(100000, 999999)}`,
      securityUnit: su.name, unitHead: `${pick(FIRST_NAMES)} ${pick(SURNAMES)}`,
      parentAdministration: REGIONS[su.regionIdx].label,
    })
  }
  // Other
  const otherNames = ['شركة الأمن والحراسة', 'الديوان الوطني للحماية المدنية', 'الهلال الأحمر التونسي', 'الشركة التونسية للنقل']
  for (const name of otherNames) {
    entityDefs.push({ name, type: 'BENEFICIARY', category: 'أخرى', phone: `74${rng(100000, 999999)}` })
  }

  const entities = []
  for (const e of entityDefs) {
    const entity = await prisma.entity.create({
      data: {
        name: e.name, type: e.type, category: e.category, phone: e.phone,
        unitHead: e.unitHead ?? null, securityUnit: e.securityUnit ?? null,
        parentAdministration: e.parentAdministration ?? null,
      },
    })
    entities.push(entity)
  }
  // Keep track of which entity index matches which security unit name
  const entityIdxBySu = {}
  for (let i = 0; i < entities.length; i++) {
    if (entities[i].securityUnit) {
      entityIdxBySu[entities[i].securityUnit] = i
    }
  }
  console.log(`  ✓ ${entities.length} جهة`)

  /* ───── الأصناف ───── */
  console.log('\n📦 إنشاء الأصناف...')
  const itemDefs = []
  for (const [cat, list] of Object.entries(ITEM_CATEGORIES)) {
    for (const i of list) {
      itemDefs.push({
        name: i.n, sku: `${i.sku}-${String(itemDefs.length + 1).padStart(3, '0')}`,
        category: cat, quantity: rng(10, 200), lowStockThreshold: rng(3, 20),
      })
    }
  }
  const items = []
  for (const i of itemDefs) {
    const item = await prisma.item.upsert({
      where: { sku: i.sku },
      update: { quantity: i.quantity, category: i.category, lowStockThreshold: i.lowStockThreshold },
      create: i,
    })
    items.push(item)
  }
  console.log(`  ✓ ${items.length} صنف`)

  /* ───── الموظفون ───── */
  console.log('\n👤 إنشاء الموظفين...')
  const RANKS = ['عريف', 'عريف أول', 'رقيب', 'رقيب أول', 'ملازم', 'ملازم أول', 'نقيب', 'مهندس', 'تقني سامي', 'تقني']
  const employeeDefs = []
  let empNum = 1
  // Entity indices that are security units (start after suppliers + admin)
  const suEntityStartIdx = supplierNames.length + adminNames.length
  for (let e = suEntityStartIdx; e < suEntityStartIdx + SECURITY_UNITS.length; e++) {
    const empCount = rng(3, 6)
    for (let j = 0; j < empCount; j++) {
      const num = String(empNum).padStart(4, '0')
      employeeDefs.push({
        entityIdx: e,
        rank: pick(RANKS),
        name: pick(FIRST_NAMES),
        surname: pick(SURNAMES),
        number: `EMP${num}`,
        phone: `${rng(20, 29)}${rng(100000, 999999)}`,
      })
      empNum++
    }
  }
  // Also add employees for central admin entities
  for (let e = supplierNames.length; e < supplierNames.length + adminNames.length; e++) {
    const empCount = rng(2, 4)
    for (let j = 0; j < empCount; j++) {
      const num = String(empNum).padStart(4, '0')
      employeeDefs.push({
        entityIdx: e,
        rank: pick(RANKS),
        name: pick(FIRST_NAMES),
        surname: pick(SURNAMES),
        number: `EMP${num}`,
        phone: `${rng(20, 29)}${rng(100000, 999999)}`,
      })
      empNum++
    }
  }
  const employees = []
  for (const e of employeeDefs) {
    const emp = await prisma.employee.create({
      data: {
        entityId: entities[e.entityIdx].id,
        rank: e.rank, name: e.name, surname: e.surname,
        number: e.number, phone: e.phone,
      },
    })
    employees.push(emp)
  }
  console.log(`  ✓ ${employees.length} موظف`)

  /* ───── عمليات الإدخال ───── */
  console.log('\n📥 إنشاء عمليات الإدخال...')
  let recNum = 1
  for (let i = 0; i < 60; i++) {
    const ref = `REC-2025-${String(recNum).padStart(4, '0')}`
    const suIdx = rng(0, SECURITY_UNITS.length - 1)
    const user = createdUsers.find(u => u.securityUnit === SECURITY_UNITS[suIdx].name && (u.role === 'USER' || u.role === 'SECTION_CHIEF'))
    if (!user) continue
    const supplierIdx = rng(0, supplierNames.length - 1)
    const itemCount = rng(2, 6)
    const receptionItems = []
    for (let j = 0; j < itemCount; j++) {
      const itemIdx = rng(0, items.length - 1)
      const qty = rng(5, 40)
      receptionItems.push({ itemId: items[itemIdx].id, quantity: qty })
    }
    try {
      await prisma.reception.create({
        data: {
          reference: ref, notes: `إدخال ${itemCount} صنف`,
          securityUnit: SECURITY_UNITS[suIdx].name,
          userId: user.id,
          supplierId: entities[supplierIdx].id,
          items: { create: receptionItems },
        },
      })
      for (const ri of receptionItems) {
        await prisma.item.update({ where: { id: ri.itemId }, data: { quantity: { increment: ri.quantity } } })
      }
      recNum++
    } catch (e) {
      // skip duplicates
    }
  }
  console.log(`  ✓ ${recNum - 1} عملية إدخال`)

  /* ───── عمليات الإخراج ───── */
  console.log('\n📤 إنشاء عمليات الإخراج...')
  let distNum = 1
  for (let i = 0; i < 50; i++) {
    const ref = `DIST-2025-${String(distNum).padStart(4, '0')}`
    const suIdx = rng(0, SECURITY_UNITS.length - 1)
    const user = createdUsers.find(u => u.securityUnit === SECURITY_UNITS[suIdx].name && (u.role === 'USER' || u.role === 'SECTION_CHIEF'))
    if (!user) continue
    const beneficiary = entities.find(e => e.securityUnit === SECURITY_UNITS[suIdx].name)
    if (!beneficiary) continue
    const emp = employees.find(e => {
      const entity = entities.find(en => en.id === e.entityId)
      return entity && entity.securityUnit === SECURITY_UNITS[suIdx].name
    })
    const itemCount = rng(1, 4)
    const distItems = []
    for (let j = 0; j < itemCount; j++) {
      const itemIdx = rng(0, items.length - 1)
      const qty = rng(1, 10)
      if (items[itemIdx].quantity >= qty) {
        distItems.push({ itemId: items[itemIdx].id, quantity: qty })
      }
    }
    if (distItems.length === 0) continue
    try {
      await prisma.distribution.create({
        data: {
          reference: ref, notes: `إخراج ${distItems.length} صنف`,
          securityUnit: SECURITY_UNITS[suIdx].name,
          userId: user.id,
          beneficiaryId: beneficiary.id,
          assignedToId: emp?.id ?? null,
          items: { create: distItems },
        },
      })
      for (const di of distItems) {
        await prisma.item.update({ where: { id: di.itemId }, data: { quantity: { decrement: di.quantity } } })
      }
      distNum++
    } catch (e) {
      // skip duplicates
    }
  }
  console.log(`  ✓ ${distNum - 1} عملية إخراج`)

  /* ───── الوسائل ───── */
  console.log('\n🚗 إنشاء الوسائل...')
  const VEHICLE_TYPES = ['غزوال بيك آب', 'P4', 'سيارة سياحية', 'شاحنة صغيرة', 'سيارة إسعاف', 'حافلة نقل', 'مضخة مياه', 'سيارة رباعية الدفع', 'دراجة نارية']
  const VEHICLE_KINDS = ['وسيلة نقل إدارية', 'وسيلة نقل لوجستيك', 'وسيلة إسعاف', 'مضخة مياه', 'وسيلة نقل جماعي', 'دراجة نارية']
  const FUEL_TYPES = ['بنزين رفيع', 'غزوال']
  let vhNum = 1
  for (let i = 0; i < 35; i++) {
    const adminNumber = `VN-${String(vhNum).padStart(4, '0')}`
    const suIdx = rng(0, SECURITY_UNITS.length - 1)
    const entity = entities.find(e => e.securityUnit === SECURITY_UNITS[suIdx].name)
    if (!entity) continue
    const isBroken = Math.random() < 0.3
    const vt = pick(VEHICLE_TYPES)
    try {
      await prisma.vehicle.create({
        data: {
          adminNumber, vehicleType: vt,
          type: pick(VEHICLE_KINDS),
          fuelType: pick(FUEL_TYPES),
          fuelQuota: rng(30, 120),
          status: isBroken ? 'BROKEN' : 'OPERATIONAL',
          entityId: entity.id,
          securityUnit: SECURITY_UNITS[suIdx].name,
          breakdownRef: isBroken ? `BRK-${String(vhNum).padStart(4, '0')}` : null,
          breakdownDate: isBroken ? new Date(2025, rng(0, 11), rng(1, 28)) : null,
          breakdownType: isBroken ? pick(['محرك', 'هيكل', 'كهرباء', 'إطارات', 'ناقل حركة', 'تبريد', 'مكابح']) : null,
        },
      })
      vhNum++
    } catch { /* skip */ }
  }
  console.log(`  ✓ ${vhNum - 1} وسيلة`)

  // Fetch all vehicles for later use
  const allVehicles = await prisma.vehicle.findMany()
  console.log(`  ✓ إنشاء سجلات الأعطال...`)
  let bdCount = 0
  for (const v of allVehicles) {
    if (v.status === 'BROKEN') {
      await prisma.vehicleBreakdown.create({
        data: {
          vehicleId: v.id,
          breakdownDate: v.breakdownDate || new Date(2025, rng(0, 11), rng(1, 28)),
          breakdownRef: v.breakdownRef,
          breakdownType: v.breakdownType,
          notes: 'عطب مسجل',
        },
      })
      bdCount++
      // Sometimes add a second historical breakdown + repair
      if (Math.random() < 0.4) {
        const oldDate = new Date(2024, rng(0, 11), rng(1, 28))
        await prisma.vehicleBreakdown.create({
          data: {
            vehicleId: v.id,
            breakdownDate: oldDate,
            breakdownRef: `BRK-HIST-${v.adminNumber}`,
            breakdownType: pick(['محرك', 'هيكل', 'كهرباء', 'إطارات']),
            repairDate: new Date(oldDate.getTime() + rng(3, 30) * 86400000),
            notes: 'تمت الصيانة',
          },
        })
        bdCount++
      }
    } else {
      // Historical breakdown + repair for operational vehicles
      if (Math.random() < 0.5) {
        const oldDate = new Date(2024, rng(0, 11), rng(1, 28))
        await prisma.vehicleBreakdown.create({
          data: {
            vehicleId: v.id,
            breakdownDate: oldDate,
            breakdownRef: `BRK-HIST-${v.adminNumber}`,
            breakdownType: pick(['محرك', 'هيكل', 'كهرباء', 'إطارات']),
            repairDate: new Date(oldDate.getTime() + rng(3, 30) * 86400000),
            notes: 'تمت الصيانة',
          },
        })
        bdCount++
      }
    }
  }
  console.log(`  ✓ ${bdCount} سجل عطل`)

  /* ───── سجلات المحروقات ───── */
  console.log('\n⛽ إنشاء سجلات المحروقات...')
  let fuelCount = 0
  for (const v of allVehicles) {
    // 12 months for some, fewer for others
    const monthCount = Math.random() < 0.4 ? rng(1, 6) : rng(6, 12)
    for (let m = 1; m <= monthCount; m++) {
      const startKm = rng(1000, 80000)
      const endKm = startKm + rng(200, 800)
      try {
        await prisma.fuelRecord.create({
          data: {
            vehicleId: v.id, month: m, year: 2025,
            monthlyQuotaLiters: v.fuelQuota || 60,
            consumedAmount: rng(50, 400),
            startMileage: startKm, endMileage: endKm,
          },
        })
        fuelCount++
      } catch { /* skip duplicate */ }
    }
  }
  console.log(`  ✓ ${fuelCount} سجل وقود`)

  /* ───── أسعار المحروقات ───── */
  console.log('\n⛽ إنشاء أسعار المحروقات...')
  const prices = [
    { fuelType: 'بنزين رفيع', pricePerLiter: 2.450 },
    { fuelType: 'غزوال', pricePerLiter: 2.150 },
    { fuelType: 'غاز البترول المسيل', pricePerLiter: 1.800 },
  ]
  for (const p of prices) {
    await prisma.fuelPrice.upsert({ where: { fuelType: p.fuelType }, update: {}, create: p })
  }
  console.log(`  ✓ ${prices.length} سعر`)

  /* ───── المشاريع ───── */
  console.log('\n🏗️ إنشاء المشاريع...')
  const projectTypes = ['CONSTRUCTION', 'DEVELOPMENT', 'PROTECTION']
  const projectStatuses = ['STUDY', 'WORK', 'COMPLETED', 'SUSPENDED']
  const projectNames = [
    'بناء سور خارجي', 'تركيب كاميرات مراقبة', 'صيانة مقر الوحدة', 'تجهيز مركز تدريب',
    'نظام حماية إلكتروني', 'بناء مخازن إضافية', 'تطوير الشبكة الداخلية',
    'تركيب مولدات كهربائية', 'إنشاء موقف سيارات', 'توريد نظام اتصال',
    'تهيئة مكاتب إدارية', 'تركيب أجهزة تكييف', 'مد شبكة مياه', 'تعزيز الإنارة الخارجية',
    'بناء غرفة حراسة', 'تركيب بوابات أمنية', 'صيانة الأسوار', 'تجهيز قاعة اجتماعات',
    'نظام إطفاء حريق', 'عزل حراري للمبنى',
  ]
  let projCount = 0
  for (const name of projectNames) {
    const suIdx = rng(0, SECURITY_UNITS.length - 1)
    const entity = entities.find(e => e.securityUnit === SECURITY_UNITS[suIdx].name)
    if (!entity) continue
    const status = pick(projectStatuses)
    try {
      await prisma.project.create({
        data: {
          name: `${name} - ${SECURITY_UNITS[suIdx].name}`,
          type: pick(projectTypes),
          status,
          progress: status === 'COMPLETED' ? 100 : status === 'STUDY' ? rng(0, 15) : rng(20, 80),
          budget: rng(3, 30) * 10000,
          budgetYear: rng(2024, 2026),
          entityId: entity.id,
          securityUnit: SECURITY_UNITS[suIdx].name,
          startDate: new Date(2025, rng(0, 11), rng(1, 28)),
          expectedEndDate: new Date(2026, rng(0, 11), rng(1, 28)),
          notes: name,
        },
      })
      projCount++
    } catch { /* skip */ }
  }
  console.log(`  ✓ ${projCount} مشروع`)

  /* ───── العقارات ───── */
  console.log('\n🏛️ إنشاء حالة العقارات...')
  const CONDITIONS = ['ممتازة', 'جيدة', 'تحتاج صيانة', 'متدهورة']
  const DEPENDENCIES = ['أملاك دولة', 'ملكية خاصة للدولة', 'كراء']
  let propCount = 0
  for (let si = 0; si < SECURITY_UNITS.length; si++) {
    if (Math.random() > 0.5) continue // ~50% of units have property records
    const entity = entities.find(e => e.securityUnit === SECURITY_UNITS[si].name)
    if (!entity) continue
    try {
      await prisma.property.create({
        data: {
          entityId: entity.id,
          parcelNumber: `TN-${String(si).padStart(2, '0')}-${rng(100, 999)}`,
          ownerEntity: 'وزارة الداخلية',
          administrativeDependency: pick(DEPENDENCIES),
          acquisitionDate: new Date(rng(2000, 2020), rng(0, 11), rng(1, 28)),
          geographicLocation: `منطقة ${SECURITY_UNITS[si].name}`,
          coordinates: `36.${rng(1000, 9999)}N 10.${rng(1000, 9999)}E`,
          totalArea: rng(500, 5000),
          floorCount: rng(1, 4),
          officeCount: rng(5, 30),
          constructionYear: rng(1990, 2020),
          buildingCondition: pick(CONDITIONS),
          usingEntity: 'الحرس الوطني',
          exploitationStartDate: new Date(rng(2005, 2022), rng(0, 11), rng(1, 28)),
          propertyManager: `${pick(FIRST_NAMES)} ${pick(SURNAMES)}`,
          garageParkingSpots: `${rng(5, 30)}`,
          warehouses: `${rng(1, 5)} مخازن`,
          greenSpaces: Math.random() > 0.5 ? `${rng(50, 500)} م²` : null,
          citizenSpace: Math.random() > 0.6 ? 'فضاء استقبال المواطنين' : null,
          surveillanceCameras: Math.random() > 0.3 ? `${rng(5, 30)} كاميرا` : null,
          specialSystems: Math.random() > 0.7 ? 'نظام إنذار مركزي' : null,
          fenceStatus: Math.random() > 0.2 ? pick(['سور إسمنتي', 'سور حديدي', 'سور إسمنتي بارتفاع 3م']) : null,
          detentionRoomCount: Math.random() > 0.4 ? rng(2, 6) : null,
          detentionRoomsCompliant: Math.random() > 0.3 ? (Math.random() > 0.2) : null,
          propertyDispositionNature: pick(['استغلال مباشر', 'كراء', 'إدارة']),
          hasLegalDisputes: Math.random() < 0.15,
          securityUnit: SECURITY_UNITS[si].name,
        },
      })
      propCount++
    } catch { /* skip */ }
  }
  console.log(`  ✓ ${propCount} عقار`)

  /* ───── الميزانيات ───── */
  console.log('\n💰 إنشاء الميزانيات...')
  const budgetDefs = [
    { name: 'ميزانية التجهيزات 2025', dept: 'مديرية التجهيزات', amount: 800000, year: 2025, supply: ['تجهيزات إعلامية', 'معدات أمنية', 'أثاث مكاتب'] },
    { name: 'ميزانية الصيانة 2025', dept: 'مديرية اللوجستيك', amount: 350000, year: 2025, supply: ['قطع غيار', 'مواد صيانة', 'إطارات'] },
    { name: 'ميزانية المشاريع 2025', dept: 'مديرية التجهيزات', amount: 1200000, year: 2025, supply: ['مواد بناء', 'معدات كهربائية'] },
    { name: 'ميزانية المحروقات 2025', dept: 'مديرية اللوجستيك', amount: 500000, year: 2025, supply: ['وقود', 'زيوت'] },
    { name: 'ميزانية التجهيزات 2026', dept: 'مديرية التجهيزات', amount: 950000, year: 2026, supply: ['تجهيزات إعلامية', 'كاميرات مراقبة'] },
    { name: 'ميزانية الصيانة 2026', dept: 'مديرية اللوجستيك', amount: 400000, year: 2026, supply: ['قطع غيار', 'صيانة وسائل'] },
    { name: 'ميزانية المشاريع 2026', dept: 'مديرية التجهيزات', amount: 1500000, year: 2026, supply: ['مواد بناء', 'معدات'] },
    { name: 'ميزانية المحروقات 2026', dept: 'مديرية اللوجستيك', amount: 550000, year: 2026, supply: ['وقود'] },
  ]
  let bgtCount = 0
  for (const b of budgetDefs) {
    const existing = await prisma.budget.findFirst({ where: { name: b.name } })
    if (existing) continue
    const expenseCount = rng(2, 5)
    const expenses = []
    for (let i = 0; i < expenseCount; i++) {
      expenses.push({
        date: `${b.year}-${String(rng(1, 12)).padStart(2, '0')}-${String(rng(1, 28)).padStart(2, '0')}`,
        supplier: pick(supplierNames),
        invoiceNumber: `INV-${b.year}-${String(rng(100, 999))}`,
        amount: rng(2, 30) * 10000,
        notes: `مصروف ${i + 1}`,
        addedBy: 'admin@gn.tn',
      })
    }
    try {
      await prisma.budget.create({
        data: {
          name: b.name, department: b.dept, amount: b.amount,
          startDate: `${b.year}-01-01`, endDate: `${b.year}-12-31`,
          status: 'active', securityUnit: 'الإدارة العامة للحرس الوطني',
          createdBy: 'admin@gn.tn',
          supplyRequests: { create: b.supply.map(t => ({ title: t, createdBy: 'admin@gn.tn' })) },
          expenses: { create: expenses },
        },
      })
      bgtCount++
    } catch { /* skip */ }
  }
  console.log(`  ✓ ${bgtCount} ميزانية`)

  /* ───── الملخص ───── */
  const totalItems = await prisma.item.aggregate({ _sum: { quantity: true } })
  console.log('\n═══════════════════════════════════════════')
  console.log('✅ تم إكمال تعبئة البيانات بنجاح!')
  console.log('═══════════════════════════════════════════')
  console.log(`  👤 المستخدمون:      ${userDefs.length}`)
  console.log(`  🏢 الجهات:           ${entities.length}`)
  console.log(`  📦 الأصناف:          ${items.length} (مخزون ${totalItems._sum.quantity})`)
  console.log(`  👥 الموظفون:         ${employees.length}`)
  console.log(`  📥 عمليات الإدخال:   ${recNum - 1}`)
  console.log(`  📤 عمليات الإخراج:   ${distNum - 1}`)
  console.log(`  🚗 الوسائل:          ${allVehicles.length}`)
  console.log(`  🔧 سجلات الأعطال:    ${bdCount}`)
  console.log(`  ⛽ سجلات المحروقات:  ${fuelCount}`)
  console.log(`  🏗️ المشاريع:         ${projCount}`)
  console.log(`  🏛️ العقارات:         ${propCount}`)
  console.log(`  💰 الميزانيات:       ${bgtCount}`)
  console.log('')
  console.log('🔑 كلمة المرور: user123 (admin@gn.tn: admin123)')
}

main()
  .catch((e) => { console.error('❌ خطأ:', e) })
  .finally(() => prisma.$disconnect())
