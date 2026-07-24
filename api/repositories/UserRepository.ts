import db from '../database'
import { User, UserWithDetails, CreateUserDto, UpdateUserDto } from '../models/User'

export const UserRepository = {
  findAll: (page: number, pageSize: number, keyword?: string, departmentId?: number, status?: number): Promise<{ list: UserWithDetails[]; total: number }> => {
    return new Promise((resolve, reject) => {
      let query = `
        SELECT u.*, d.name AS department_name, r.name AS role_name
        FROM users u
        LEFT JOIN departments d ON u.department_id = d.id
        LEFT JOIN roles r ON u.role_id = r.id
        WHERE 1=1
      `
      const params: (string | number)[] = []

      if (keyword) {
        query += ` AND (u.username LIKE ? OR u.nickname LIKE ? OR u.phone LIKE ?)`
        params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`)
      }

      if (departmentId !== undefined && departmentId !== null) {
        query += ` AND u.department_id = ?`
        params.push(departmentId)
      }

      if (status !== undefined && status !== null) {
        query += ` AND u.status = ?`
        params.push(status)
      }

      query += ` ORDER BY u.created_at DESC`

      db.all(query, params, (err, rows) => {
        if (err) return reject(err)

        const total = rows.length
        const offset = (page - 1) * pageSize
        const list = rows.slice(offset, offset + pageSize).map((row: any) => ({
          ...row,
          permissions: row.permissions ? JSON.parse(row.permissions) : []
        }))

        resolve({ list, total })
      })
    })
  },

  findById: (id: number): Promise<User & { role_name?: string; permissions?: string[] } | null> => {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT u.*, r.name AS role_name, r.permissions 
         FROM users u 
         LEFT JOIN roles r ON u.role_id = r.id 
         WHERE u.id = ?`,
        [id],
        (err, row) => {
          if (err) return reject(err)
          if (!row) return resolve(null)
          resolve({
            ...row,
            permissions: row.permissions ? JSON.parse(row.permissions) : []
          })
        }
      )
    })
  },

  findByUsername: (username: string): Promise<User & { role_name?: string; permissions?: string[] } | null> => {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT u.*, r.name AS role_name, r.permissions 
         FROM users u 
         LEFT JOIN roles r ON u.role_id = r.id 
         WHERE u.username = ?`,
        [username],
        (err, row) => {
          if (err) return reject(err)
          if (!row) return resolve(null)
          resolve({
            ...row,
            permissions: row.permissions ? JSON.parse(row.permissions) : []
          })
        }
      )
    })
  },

  create: (data: CreateUserDto): Promise<User> => {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO users (username, nickname, password, phone, department_id, role_id, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [data.username, data.nickname, data.password, data.phone, data.department_id, data.role_id, data.status],
        function(err) {
          if (err) return reject(err)
          db.get('SELECT * FROM users WHERE id = ?', [this.lastID], (err, row) => {
            if (err) return reject(err)
            resolve(row!)
          })
        }
      )
    })
  },

  update: (id: number, data: UpdateUserDto): Promise<User> => {
    return new Promise((resolve, reject) => {
      const filteredData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => value !== undefined && value !== null)
      )
      const keys = Object.keys(filteredData)
      const values = Object.values(filteredData)
      const setClause = keys.map(key => `${key} = ?`).join(', ')
      const params = [...values, id]

      db.run(
        `UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        params,
        function(err) {
          if (err) return reject(err)
          db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
            if (err) return reject(err)
            resolve(row!)
          })
        }
      )
    })
  },

  delete: (id: number): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM users WHERE id = ?', [id], (err) => {
        if (err) return reject(err)
        resolve()
      })
    })
  },

  count: (): Promise<number> => {
    return new Promise((resolve, reject) => {
      db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
        if (err) return reject(err)
        resolve(row!.count)
      })
    })
  },

  countActive: (): Promise<number> => {
    return new Promise((resolve, reject) => {
      db.get('SELECT COUNT(*) as count FROM users WHERE status = 1', (err, row) => {
        if (err) return reject(err)
        resolve(row!.count)
      })
    })
  },

  findCoaches: (): Promise<{ id: number; nickname: string }[]> => {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT u.id, u.nickname 
         FROM users u 
         JOIN roles r ON u.role_id = r.id 
         WHERE r.code = 'admin' AND u.status = 1`,
        [],
        (err, rows) => {
          if (err) return reject(err)
          resolve(rows as { id: number; nickname: string }[])
        }
      )
    })
  }
}
