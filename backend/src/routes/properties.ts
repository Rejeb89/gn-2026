import { Router } from 'express'
import { authGuard } from '../middleware/authGuard'
import { roleGuard } from '../middleware/roleGuard'
import * as propertyController from '../controllers/propertyController'

const router = Router()

router.get('/entity/:entityId', authGuard, propertyController.getByEntity)
router.post('/entity/:entityId', authGuard, roleGuard(['ADMIN', 'SECTION_CHIEF']), propertyController.upsert)
router.delete('/entity/:entityId', authGuard, roleGuard(['ADMIN', 'SECTION_CHIEF']), propertyController.remove)

export default router
