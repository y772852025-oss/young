import db from '../database'
import { Log, CreateLogDto } from '../models/Log'

export const LogRepository = {
  findAll: (page: number, pageSize: number, operator?: string, module?: string, operationType?: string, startTime?: string, endTime?: string): Promise<{ list: Log[]; total: number }> => {
    return new Promise((resolve, reject) => {
      let query = 'SELECT * FROM logs WHERE 1=1'
      const params: (string | number)[] = []

      if (operator) {
        query += ` AND (operator_name LIKE ? OR operator_id = ?)`
        params.push(`%${operator}%`, isNaN(Number(operator)) ? '' : Number(operator))
      }

      if (module) {
        query += ` AND module = ?`
        params.push(module)
      }

      if (operationType) {
        query += ` AND operation_type = ?`
        params.push(operationType)
      }

      if (startTime) {
        query += ` AND operation_time >= ?`
        params.push(startTime)
      }

      if (endTime) {
        query += ` AND operation_time <= ?`
        params.push(endTime)
      }

      query += ` ORDER BY operation_time DESC`

      db.all(query, params, (err, rows) => {
        if (err) return reject(err)

        const total = rows.length
        const offset = (page - 1) * pageSize
        const list = rows.slice(offset, offset + pageSize)

        resolve({ list, total })
      })
    })
  },

  findById: (id: number): Promise<Log | null> => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM logs WHERE id = ?', [id], (err, row) => {
        if (err) return reject(err)
        resolve(row || null)
      })
    })
  },

  create: (data: CreateLogDto): Promise<Log> => {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO logs (operator_id, operator_name, module, operation_type, operation_content, ip_address, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [data.operator_id, data.operator_name, data.module, data.operation_type, data.operation_content, data.ip_address, data.status || 1],
        function(err) {
          if (err) return reject(err)
          db.get('SELECT * FROM logs WHERE id = ?', [this.lastID], (err, row) => {
            if (err) return reject(err)
            resolve(row!)
          })
        }
      )
    })
  },

  count: (): Promise<number> => {
    return new Promise((resolve, reject) => {
      db.get('SELECT COUNT(*) as count FROM logs', (err, row) => {
        if (err) return reject(err)
        resolve(row!.count)
      })
    })
  },

  countToday: (): Promise<number> => {
    return new Promise((resolve, reject) => {
      const today = new Date().toISOString().split('T')[0]
      db.get('SELECT COUNT(*) as count FROM logs WHERE DATE(operation_time) = ?', [today], (err, row) => {
        if (err) return reject(err)
        resolve(row!.count)
      })
    })
  },

  getDailyTrend: (days: number = 7): Promise<{ date: string; count: number }[]> => {
    return new Promise((resolve, reject) => {
      const results: { date: string; count: number }[] = []
      const today = new Date()

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today)
        date.setDate(date.getDate() - i)
        const dateStr = date.toISOString().split('T')[0]
        const label = `${date.getMonth() + 1}/${date.getDate()}`
        results.push({ date: label, count: 0 })
      }

      const startDate = new Date(today)
      startDate.setDate(startDate.getDate() - (days - 1))
      const startDateStr = startDate.toISOString().split('T')[0]

      db.all(
        `SELECT DATE(operation_time) as day, COUNT(*) as count FROM logs WHERE DATE(operation_time) >= ? GROUP BY DATE(operation_time) ORDER BY day`,
        [startDateStr],
        (err, rows: any[]) => {
          if (err) return reject(err)

          rows.forEach(row => {
            const date = new Date(row.day)
            const label = `${date.getMonth() + 1}/${date.getDate()}`
            const found = results.find(r => r.date === label)
            if (found) {
              found.count = row.count
            }
          })

          resolve(results)
        }
      )
    })
  },

  getLastLoginTime: (): Promise<string | null> => {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT operation_time FROM logs WHERE module = ? AND operation_type = ? ORDER BY operation_time DESC LIMIT 1',
        ['认证', '登录'],
        (err, row: any) => {
          if (err) return reject(err)
          resolve(row?.operation_time || null)
        }
      )
    })
  }
}
