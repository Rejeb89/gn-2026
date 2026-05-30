import { z } from 'zod'

export const createPropertySchema = z.object({
  parcelNumber: z.string().optional(),
  ownerEntity: z.string().optional(),
  administrativeDependency: z.enum(['ملكية دولة', 'ملكية خاصة للدولة', 'كراء']).optional(),
  acquisitionDate: z.string().optional(),
  geographicLocation: z.string().optional(),
  coordinates: z.string().optional(),
  totalArea: z.number().positive().optional(),
  floorCount: z.number().int().min(0).optional(),
  officeCount: z.number().int().min(0).optional(),
  constructionYear: z.number().int().min(1800).max(2100).optional(),
  buildingCondition: z.enum(['ممتازة', 'جيدة', 'تحتاج صيانة', 'متدهورة']).optional(),
  usingEntity: z.string().optional(),
  exploitationStartDate: z.string().optional(),
  propertyManager: z.string().optional(),
  garageParkingSpots: z.string().optional(),
  warehouses: z.string().optional(),
  greenSpaces: z.string().optional(),
  citizenSpace: z.string().optional(),
  surveillanceCameras: z.string().optional(),
  specialSystems: z.string().optional(),
  fenceStatus: z.string().optional(),
  detentionRoomCount: z.number().int().min(0).optional(),
  detentionRoomsCompliant: z.boolean().optional(),
  propertyDispositionNature: z.string().optional(),
  hasLegalDisputes: z.boolean().optional(),
})

export const updatePropertySchema = createPropertySchema.partial()
