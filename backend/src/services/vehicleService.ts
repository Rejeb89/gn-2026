import prisma from '../config/database'
import { vehicleSchema, type CreateVehicleInput, type UpdateVehicleInput } from '../validation'

export { vehicleSchema }

export const listBrokenVehicles = async (securityUnit?: string | null, regionSecurityUnits?: string[]) => {
  const where: any = { status: 'BROKEN' }
  if (securityUnit) {
    where.securityUnit = securityUnit
  } else if (regionSecurityUnits && regionSecurityUnits.length > 0) {
    where.securityUnit = { in: regionSecurityUnits }
  }
  return prisma.vehicle.findMany({
    where,
    include: { entity: { select: { id: true, name: true, category: true } }, breakdowns: { orderBy: { createdAt: 'desc' } } },
    orderBy: { breakdownDate: 'desc' },
  })
}

export const listAllBreakdownHistory = async (securityUnit?: string | null, regionSecurityUnits?: string[]) => {
  const where: any = {}
  if (securityUnit) {
    where.securityUnit = securityUnit
  } else if (regionSecurityUnits && regionSecurityUnits.length > 0) {
    where.securityUnit = { in: regionSecurityUnits }
  }
  const vehicles = await prisma.vehicle.findMany({
    where,
    include: {
      entity: { select: { id: true, name: true, category: true } },
      breakdowns: { orderBy: { createdAt: 'desc' } },
    },
  })
  return vehicles.filter(v => v.breakdowns.length > 0)
}

export const listVehicles = async (securityUnit?: string | null) => {
  const where: any = {}
  if (securityUnit) where.securityUnit = securityUnit
  return prisma.vehicle.findMany({
    where,
    include: { entity: { select: { id: true, name: true, category: true } } },
    orderBy: { createdAt: 'desc' },
  })
}

export const getVehicleById = async (id: number, securityUnit?: string | null) => {
  const where: any = { id }
  if (securityUnit) where.securityUnit = securityUnit
  return prisma.vehicle.findFirst({
    where,
    include: { entity: { select: { id: true, name: true } }, breakdowns: { orderBy: { createdAt: 'desc' } } },
  })
}

const normalizeVehicleData = (data: CreateVehicleInput | UpdateVehicleInput) => {
  const { breakdownDate, ...rest } = data as any
  return {
    ...rest,
    ...(breakdownDate !== undefined
      ? { breakdownDate: breakdownDate ? new Date(breakdownDate) : null }
      : {}),
  }
}

export const createVehicle = async (data: CreateVehicleInput, securityUnit?: string | null) => {
  const { breakdownDate, breakdownRef, breakdownType, ...rest } = data as any
  const normalizedDate = breakdownDate ? new Date(breakdownDate) : undefined
  const vehicle = await prisma.vehicle.create({
    data: {
      ...rest,
      breakdownDate: normalizedDate ?? null,
      breakdownRef: breakdownRef ?? null,
      breakdownType: breakdownType ?? null,
      securityUnit: securityUnit ?? null,
    },
    include: { entity: { select: { id: true, name: true } } },
  })
  if (rest.status === 'BROKEN') {
    await prisma.vehicleBreakdown.create({
      data: {
        vehicleId: vehicle.id,
        breakdownDate: normalizedDate || new Date(),
        breakdownRef: breakdownRef ?? null,
        breakdownType: breakdownType ?? null,
        notes: rest.notes ?? null,
      },
    })
  }
  return vehicle
}

export const updateVehicle = async (id: number, data: UpdateVehicleInput, securityUnit?: string | null) => {
  if (securityUnit) {
    const existing = await prisma.vehicle.findFirst({ where: { id, securityUnit } })
    if (!existing) throw new Error('المركبة غير موجودة أو لا يمكنك تعديلها')
  }
  const old = await prisma.vehicle.findUnique({ where: { id } })
  const { breakdownDate, breakdownRef, breakdownType, status, ...rest } = data as any
  const normalizedDate = breakdownDate ? new Date(breakdownDate) : undefined

  const vehicle = await prisma.vehicle.update({
    where: { id },
    data: {
      ...rest,
      ...(breakdownDate !== undefined ? { breakdownDate: normalizedDate ?? null } : {}),
      ...(breakdownRef !== undefined ? { breakdownRef } : {}),
      ...(breakdownType !== undefined ? { breakdownType } : {}),
      ...(status !== undefined ? { status } : {}),
    },
    include: { entity: { select: { id: true, name: true } } },
  })

  const wasBroken = old?.status === 'BROKEN'
  const nowBroken = vehicle.status === 'BROKEN'

  if (!wasBroken && nowBroken) {
    await prisma.vehicleBreakdown.create({
      data: {
        vehicleId: id,
        breakdownDate: normalizedDate || new Date(),
        breakdownRef: breakdownRef ?? old?.breakdownRef ?? null,
        breakdownType: breakdownType ?? old?.breakdownType ?? null,
        notes: rest.notes ?? null,
      },
    })
  } else if (wasBroken && !nowBroken) {
    const openBreakdown = await prisma.vehicleBreakdown.findFirst({
      where: { vehicleId: id, repairDate: null },
      orderBy: { createdAt: 'desc' },
    })
    if (openBreakdown) {
      await prisma.vehicleBreakdown.update({
        where: { id: openBreakdown.id },
        data: { repairDate: new Date() },
      })
    }
  } else if (wasBroken && nowBroken) {
    const openBreakdown = await prisma.vehicleBreakdown.findFirst({
      where: { vehicleId: id, repairDate: null },
      orderBy: { createdAt: 'desc' },
    })
    if (openBreakdown) {
      await prisma.vehicleBreakdown.update({
        where: { id: openBreakdown.id },
        data: {
          breakdownDate: normalizedDate ?? openBreakdown.breakdownDate,
          breakdownRef: breakdownRef ?? openBreakdown.breakdownRef,
          breakdownType: breakdownType ?? openBreakdown.breakdownType,
        },
      })
    }
  }

  return vehicle
}

export const deleteVehicle = async (id: number, securityUnit?: string | null) => {
  if (securityUnit) {
    const existing = await prisma.vehicle.findFirst({ where: { id, securityUnit } })
    if (!existing) throw new Error('المركبة غير موجودة أو لا يمكنك حذفها')
  }
  await prisma.vehicle.delete({ where: { id } })
}
