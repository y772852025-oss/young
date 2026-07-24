import express from 'express'
import { DepartmentController } from '../controllers/DepartmentController'
import { authMiddleware } from '../middleware/auth'

const router = express.Router()

router.get('/', authMiddleware, DepartmentController.getAllDepartments)
router.get('/tree', authMiddleware, DepartmentController.getDepartmentTree)
router.get('/:id', authMiddleware, DepartmentController.getDepartmentById)
router.post('/', authMiddleware, DepartmentController.createDepartment)
router.put('/:id', authMiddleware, DepartmentController.updateDepartment)
router.delete('/:id', authMiddleware, DepartmentController.deleteDepartment)

export default router
