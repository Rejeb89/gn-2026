const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  console.log('🗑️ بدء حذف جميع البيانات مع الاحتفاظ بمسؤول النظام...\n')

  // Delete in dependency-safe order (child tables first)
  const steps = [
    ['MonthlyFuelService',        prisma.monthlyFuelService.deleteMany()],
    ['DeliveryReceipt',           prisma.deliveryReceipt.deleteMany()],
    ['FuelRecord',                prisma.fuelRecord.deleteMany()],
    ['VehicleBreakdown',          prisma.vehicleBreakdown.deleteMany()],
    ['DistributionItem',          prisma.distributionItem.deleteMany()],
    ['ReceptionItem',             prisma.receptionItem.deleteMany()],
    ['Distribution (child: items, receipt)', prisma.distribution.deleteMany()],
    ['Reception (child: items)',  prisma.reception.deleteMany()],
    ['Log',                       prisma.log.deleteMany()],
    ['AuditLog',                  prisma.auditLog.deleteMany()],
    ['BudgetExpense',             prisma.budgetExpense.deleteMany()],
    ['SupplyRequest',             prisma.supplyRequest.deleteMany()],
    ['Property',                  prisma.property.deleteMany()],
    ['Project',                   prisma.project.deleteMany()],
    ['Vehicle',                   prisma.vehicle.deleteMany()],
    ['Employee',                  prisma.employee.deleteMany()],
    ['Entity',                    prisma.entity.deleteMany()],
    ['Item',                      prisma.item.deleteMany()],
    ['Budget',                    prisma.budget.deleteMany()],
    ['FuelPrice',                 prisma.fuelPrice.deleteMany()],
  ]

  for (const [name, promise] of steps) {
    const result = await promise
    console.log(`  ✓ ${name}: ${result.count} سجل`)
  }

  // Delete all non-admin users
  const deletedUsers = await prisma.user.deleteMany({
    where: { role: { not: 'ADMIN' } },
  })
  console.log(`  ✓ User (غير المسؤول): ${deletedUsers.count} مستخدم`)

  // Verify only admin remains
  const remaining = await prisma.user.count()
  const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } })
  console.log(`\n✅ تم الحذف بنجاح!`)
  console.log(`  👤 المستخدمون المتبقون: ${remaining} (${admin?.email})`)
}

main()
  .catch((e) => console.error('❌ خطأ:', e))
  .finally(() => prisma.$disconnect())
