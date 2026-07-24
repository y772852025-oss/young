import express from 'express'
import cors from 'cors'
import path from 'path'
import './database'
import './init'
import { loggerMiddleware } from './middleware/logger'
import authRoutes from './routes/auth'
import userRoutes from './routes/users'
import roleRoutes from './routes/roles'
import departmentRoutes from './routes/departments'
import logRoutes from './routes/logs'
import dashboardRoutes from './routes/dashboard'

const app = express()
const PORT = Number(process.env.PORT) || 3001

app.use(cors())
app.use(express.json())
app.use(loggerMiddleware)

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/roles', roleRoutes)
app.use('/api/departments', departmentRoutes)
app.use('/api/logs', logRoutes)
app.use('/api/dashboard', dashboardRoutes)

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'TRAE后台系统 API 运行正常' })
})

const fs = require('fs')
const distPath = path.resolve(__dirname, '../dist')
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath))
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`TRAE后台系统服务运行在 http://localhost:${PORT}`)
})
