import express from 'express'
import { LogController } from '../controllers/LogController'
import { authMiddleware } from '../middleware/auth'

const router = express.Router()

router.get('/', authMiddleware, LogController.getAllLogs)
router.get('/:id', authMiddleware, LogController.getLogById)

export default router
