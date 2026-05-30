import { Request, Response } from 'express'
import * as vehicleService from '../services/vehicleService'
import { humanizePrismaError } from '../utils/prismaError'
import prisma from '../config/database'

const UNRESTRICTED_ROLES = ['ADMIN', 'REGION_CHIEF', 'BATTALION_COMMANDER', 'DISTRICT_MANAGER']
const getSU = (req: Request) => {
  const u = (req as any).user
  return UNRESTRICTED_ROLES.includes(u?.role) ? undefined : (u?.securityUnit ?? undefined)
}

async function getRegionSecurityUnits(req: Request): Promise<string[] | undefined> {
  const user = (req as any).user
  if (user.role !== 'REGION_CHIEF' && user.role !== 'BATTALION_COMMANDER' && user.role !== 'DISTRICT_MANAGER') return undefined
  if (!user.region || user.region.trim() === '') return []
  const unitsInRegion = await prisma.user.findMany({
    where: { region: user.region, securityUnit: { not: null } },
    select: { securityUnit: true },
    distinct: ['securityUnit'],
  })
  return unitsInRegion.map((u: any) => u.securityUnit).filter(Boolean)
}

export const list = async (req: Request, res: Response) => {
  try {
    const vehicles = await vehicleService.listVehicles(getSU(req))
    res.json({ data: vehicles })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
}

export const listBroken = async (req: Request, res: Response) => {
  try {
    const regionUnits = await getRegionSecurityUnits(req)
    const vehicles = await vehicleService.listBrokenVehicles(getSU(req), regionUnits)
    res.json({ data: vehicles })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
}

export const listBreakdownHistory = async (req: Request, res: Response) => {
  try {
    const regionUnits = await getRegionSecurityUnits(req)
    const vehicles = await vehicleService.listAllBreakdownHistory(getSU(req), regionUnits)
    res.json({ data: vehicles })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
}

export const getById = async (req: Request, res: Response) => {
  try {
    const vehicle = await vehicleService.getVehicleById(Number(req.params.id), getSU(req))
    if (!vehicle) return res.status(404).json({ error: 'غير موجود' })
    res.json({ data: vehicle })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
}

export const create = async (req: Request, res: Response) => {
  try {
    const su = (req as any).user?.securityUnit
    const vehicle = await vehicleService.createVehicle(req.body, su)
    res.status(201).json({ data: vehicle })
  } catch (err: any) {
    res.status(400).json({ error: humanizePrismaError(err) })
  }
}

export const update = async (req: Request, res: Response) => {
  try {
    const vehicle = await vehicleService.updateVehicle(Number(req.params.id), req.body, getSU(req))
    res.json({ data: vehicle })
  } catch (err: any) {
    res.status(400).json({ error: humanizePrismaError(err) })
  }
}

export const remove = async (req: Request, res: Response) => {
  try {
    await vehicleService.deleteVehicle(Number(req.params.id), getSU(req))
    res.json({ ok: true })
  } catch (err: any) {
    res.status(400).json({ error: humanizePrismaError(err) })
  }
}
