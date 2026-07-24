import db from '../database'
import { Department, DepartmentTree, CreateDepartmentDto, UpdateDepartmentDto } from '../models/Department'

export const DepartmentRepository = {
  findAll: (page: number, pageSize: number, keyword?: string): Promise<{ list: Department[]; total: number }> => {
    return new Promise((resolve, reject) => {
      let query = 'SELECT * FROM departments WHERE 1=1'
      const params: (string | number)[] = []

      if (keyword) {
        query += ` AND (name LIKE ? OR manager LIKE ?)`
        params.push(`%${keyword}%`, `%${keyword}%`)
      }

      query += ` ORDER BY sort_order ASC, created_at DESC`

      db.all(query, params, (err, rows) => {
        if (err) return reject(err)

        const total = rows.length
        const offset = (page - 1) * pageSize
        const list = rows.slice(offset, offset + pageSize)

        resolve({ list, total })
      })
    })
  },

  findById: (id: number): Promise<Department | null> => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM departments WHERE id = ?', [id], (err, row) => {
        if (err) return reject(err)
        resolve(row || null)
      })
    })
  },

  findByParentId: (parentId: number): Promise<Department[]> => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM departments WHERE parent_id = ? ORDER BY sort_order ASC', [parentId], (err, rows) => {
        if (err) return reject(err)
        resolve(rows)
      })
    })
  },

  create: (data: CreateDepartmentDto): Promise<Department> => {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO departments (name, parent_id, manager, sort_order) VALUES (?, ?, ?, ?)',
        [data.name, data.parent_id || 0, data.manager || '', data.sort_order],
        function(err) {
          if (err) return reject(err)
          db.get('SELECT * FROM departments WHERE id = ?', [this.lastID], (err, row) => {
            if (err) return reject(err)
            resolve(row!)
          })
        }
      )
    })
  },

  update: (id: number, data: UpdateDepartmentDto): Promise<Department> => {
    return new Promise((resolve, reject) => {
      const keys = Object.keys(data)
      const values = Object.values(data)
      const setClause = keys.map(key => `${key} = ?`).join(', ')
      const params = [...values, id]

      db.run(
        `UPDATE departments SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        params,
        function(err) {
          if (err) return reject(err)
          db.get('SELECT * FROM departments WHERE id = ?', [id], (err, row) => {
            if (err) return reject(err)
            resolve(row!)
          })
        }
      )
    })
  },

  delete: (id: number): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM departments WHERE id = ?', [id], (err) => {
        if (err) return reject(err)
        resolve()
      })
    })
  },

  count: (): Promise<number> => {
    return new Promise((resolve, reject) => {
      db.get('SELECT COUNT(*) as count FROM departments', (err, row) => {
        if (err) return reject(err)
        resolve(row!.count)
      })
    })
  },

  countChildren: (parentId: number): Promise<number> => {
    return new Promise((resolve, reject) => {
      db.get('SELECT COUNT(*) as count FROM departments WHERE parent_id = ?', [parentId], (err, row) => {
        if (err) return reject(err)
        resolve(row!.count)
      })
    })
  },

  getTree: async (): Promise<DepartmentTree[]> => {
    const allDepartments: Department[] = await new Promise((resolve, reject) => {
      db.all('SELECT * FROM departments ORDER BY sort_order ASC', (err, rows) => {
        if (err) return reject(err)
        resolve(rows)
      })
    })

    const buildTree = (parentId: number): DepartmentTree[] => {
      return allDepartments
        .filter(d => d.parent_id === parentId)
        .map(d => ({
          ...d,
          children: buildTree(d.id)
        }))
    }

    return buildTree(0)
  }
}
