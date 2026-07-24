import { Request, Response } from 'express'
import { LogService } from '../services/LogService'

export const LogController = {
  getAllLogs: async (req: Request, res: Response) => {
    try {
      const { page = 1, pageSize = 10, operator, module, operationType, startTime, endTime } = req.query

      const result = await LogService.getAllLogs(
        Number(page),
        Number(pageSize),
        operator as string,
        module as string,
        operationType as string,
        startTime as string,
        endTime as string
      )

      res.json({
        success: true,
        data: result
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  },

  getLogById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params
      const log = await LogService.getLogById(Number(id))

      res.json({
        success: true,
        data: log
      })
    } catch (error) {
      res.status(400).json({
        success: false,
        message: (error as Error).message
      })
    }
  }
}
