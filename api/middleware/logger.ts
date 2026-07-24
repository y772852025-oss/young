import { Request, Response, NextFunction } from 'express'

export const loggerMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now()
  const { method, url, ip } = req

  res.on('finish', () => {
    const duration = Date.now() - startTime
    console.log(`[${new Date().toISOString()}] ${method} ${url} ${res.statusCode} ${duration}ms - ${ip}`)
  })

  next()
}
