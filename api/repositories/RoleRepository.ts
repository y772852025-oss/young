import db from '../database'
import { Role, CreateRoleDto, UpdateRoleDto } from '../models/Role'

export const RoleRepository = {
  findAll: (page: number, pageSize: number, keyword?: string): Promise<{ list: Role[]; total: number }> => {
    return new Promise((resolve, reject) => {
      let query = 'SELECT * FROM roles WHERE 1=1'
      const params: (string | number)[] = []

      if (keyword) {
        query += ` AND (name LIKE ? OR code LIKE ? OR description LIKE ?)`
        params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`)
      }

      query += ` ORDER BY created_at DESC`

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

  findById: (id: number): Promise<Role | null> => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM roles WHERE id = ?', [id], (err, row) => {
        if (err) return reject(err)
        resolve(row ? { ...row, permissions: row.permissions ? JSON.parse(row.permissions) : [] } : null)
      })
    })
  },

  findByCode: (code: string): Promise<Role | null> => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM roles WHERE code = ?', [code], (err, row) => {
        if (err) return reject(err)
        resolve(row ? { ...row, permissions: row.permissions ? JSON.parse(row.permissions) : [] } : null)
      })
    })
  },

  create: (data: CreateRoleDto): Promise<Role> => {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO roles (name, code, description, permissions) VALUES (?, ?, ?, ?)',
        [data.name, data.code, data.description, JSON.stringify(data.permissions)],
        function(err) {
          if (err) return reject(err)
          db.get('SELECT * FROM roles WHERE id = ?', [this.lastID], (err, row) => {
            if (err) return reject(err)
            resolve({ ...row!, permissions: row!.permissions ? JSON.parse(row!.permissions) : [] })
          })
        }
      )
    })
  },

  update: (id: number, data: UpdateRoleDto): Promise<Role> => {
    return new Promise((resolve, reject) => {
      const filteredData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => value !== undefined && value !== null)
      )
      const keys = Object.keys(filteredData)
      const values = Object.values(filteredData).map((val, index) => 
        keys[index] === 'permissions' ? JSON.stringify(val) : val
      )
      const setClause = keys.map(key => `${key} = ?`).join(', ')
      const params = [...values, id]

      db.run(
        `UPDATE roles SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        params,
        function(err) {
          if (err) return reject(err)
          db.get('SELECT * FROM roles WHERE id = ?', [id], (err, row) => {
            if (err) return reject(err)
            resolve({ ...row!, permissions: row!.permissions ? JSON.parse(row!.permissions) : [] })
          })
        }
      )
    })
  },

  delete: (id: number): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM roles WHERE id = ?', [id], (err) => {
        if (err) return reject(err)
        resolve()
      })
    })
  },

  count: (): Promise<number> => {
    return new Promise((resolve, reject) => {
      db.get('SELECT COUNT(*) as count FROM roles', (err, row) => {
        if (err) return reject(err)
        resolve(row!.count)
      })
    })
  }
}
