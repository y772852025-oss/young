import express from 'express'
import { RoleController } from '../controllers/RoleController'
import { authMiddleware } from '../middleware/auth'

const router = express.Router()

router.get('/', authMiddleware, RoleController.getAllRoles)
router.get('/:id', authMiddleware, RoleController.getRoleById)
router.post('/', authMiddleware, RoleController.createRole)
router.put('/:id', authMiddleware, RoleController.updateRole)
router.delete('/:id', authMiddleware, RoleController.deleteRole)

export default router
