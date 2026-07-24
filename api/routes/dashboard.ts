import express from 'express'
import { DashboardController } from '../controllers/DashboardController'
import { authMiddleware } from '../middleware/auth'

const router = express.Router()

router.get('/statistics', authMiddleware, DashboardController.getStatistics)
router.get('/log-trend', authMiddleware, DashboardController.getLogTrend)
router.get('/last-login-time', authMiddleware, DashboardController.getLastLoginTime)

export default router
