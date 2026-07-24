import { Request, Response } from 'express'
import { DashboardService } from '../services/DashboardService'

export const DashboardController = {
  getStatistics: async (_req: Request, res: Response) => {
    try {
      const statistics = await DashboardService.getStatistics()

      res.json({
        success: true,
        data: statistics
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  },

  getLogTrend: async (_req: Request, res: Response) => {
    try {
      const trend = await DashboardService.getLogTrend()

      res.json({
        success: true,
        data: trend
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  },

  getLastLoginTime: async (_req: Request, res: Response) => {
    try {
      const time = await DashboardService.getLastLoginTime()

      res.json({
        success: true,
        data: time
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  }
}
