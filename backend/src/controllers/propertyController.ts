import { Request, Response } from 'express'
import * as propertyService from '../services/propertyService'
import { createPropertySchema, updatePropertySchema } from '../validation/propertySchemas'

const UNRESTRICTED_ROLES = ['ADMIN', 'REGION_CHIEF', 'BATTALION_COMMANDER', 'DISTRICT_MANAGER', 'DEPARTMENT_MANAGER', 'ADMINISTRATION_HEAD']
const getSU = (req: Request) => {
  const u = (req as any).user
  return UNRESTRICTED_ROLES.includes(u?.role) ? undefined : (u?.securityUnit ?? undefined)
}

export const getByEntity = async (req: Request, res: Response) => {
  try {
    const entityId = parseInt(req.params.entityId)
    const property = await propertyService.getPropertyByEntityId(entityId, getSU(req))
    res.json({ data: property || null })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
}

export const upsert = async (req: Request, res: Response) => {
  try {
    const entityId = parseInt(req.params.entityId)
    let parsed = req.body
    // If no existing record, validate with create schema; otherwise partial
    const existing = await propertyService.getPropertyByEntityId(entityId, getSU(req))
    const schema = existing ? updatePropertySchema : createPropertySchema
    const result = schema.parse(req.body)
    const property = await propertyService.upsertProperty(entityId, result, getSU(req))
    res.json({ data: property })
  } catch (error: any) {
    if (error?.issues) {
      return res.status(400).json({ error: error.issues.map((i: any) => i.message).join('; ') })
    }
    res.status(500).json({ error: error.message })
  }
}

export const remove = async (req: Request, res: Response) => {
  try {
    const entityId = parseInt(req.params.entityId)
    await propertyService.deleteProperty(entityId, getSU(req))
    res.json({ message: 'تم حذف بيانات العقار' })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
}
