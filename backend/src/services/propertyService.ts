import prisma from '../config/database'

export const getPropertyByEntityId = async (entityId: number, securityUnit?: string) => {
  const where: any = { entityId }
  if (securityUnit) where.securityUnit = securityUnit
  return prisma.property.findUnique({ where })
}

export const upsertProperty = async (entityId: number, data: any, securityUnit?: string) => {
  const parsed: any = { ...data }
  if (parsed.acquisitionDate) parsed.acquisitionDate = new Date(parsed.acquisitionDate)
  if (parsed.exploitationStartDate) parsed.exploitationStartDate = new Date(parsed.exploitationStartDate)
  if (securityUnit) parsed.securityUnit = securityUnit

  return prisma.property.upsert({
    where: { entityId },
    create: { entityId, ...parsed },
    update: parsed,
  })
}

export const deleteProperty = async (entityId: number, securityUnit?: string) => {
  const where: any = { entityId }
  if (securityUnit) where.securityUnit = securityUnit
  return prisma.property.delete({ where })
}
