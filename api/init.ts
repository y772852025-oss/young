import db from './database'
import bcrypt from 'bcryptjs'

const initDatabase = async () => {
  db.serialize(async () => {
    const rolesExist = await new Promise<boolean>((resolve) => {
      db.get('SELECT COUNT(*) as count FROM roles', (err, row) => {
        if (err) {
          resolve(false)
          return
        }
        resolve(row!.count > 0)
      })
    })

    if (!rolesExist) {
      await new Promise<void>((resolve) => {
        db.run(
          `INSERT INTO roles (name, code, description, permissions) VALUES 
           ('BOSS', 'boss', '系统最高权限', ?),
           ('总店长', 'super_admin', '系统超级管理员', ?),
           ('教练', 'admin', '教练角色', ?),
           ('会员', 'user', '普通会员', ?)`,
          [
            JSON.stringify(['*']),
            JSON.stringify(['workbench:view', 'members:view', 'members:add', 'members:edit', 'members:delete', 'coaches:view', 'users:view', 'users:manage', 'dashboard:view', 'roles:manage', 'departments:manage', 'logs:view', 'settings:view']),
            JSON.stringify(['workbench:view', 'members:view', 'members:edit', 'coaches:view']),
            JSON.stringify(['workbench:view', 'members:view'])
          ],
          () => resolve()
        )
      })
      console.log('角色初始化完成')
    } else {
      await new Promise<void>((resolve) => {
        db.run(
          `UPDATE roles SET permissions = ? WHERE code = 'super_admin'`,
          [JSON.stringify(['workbench:view', 'members:view', 'members:add', 'members:edit', 'members:delete', 'coaches:view', 'users:view', 'users:manage', 'dashboard:view', 'roles:manage', 'departments:manage', 'logs:view', 'settings:view'])],
          () => {
            db.run(
              `UPDATE roles SET permissions = ? WHERE code = 'admin'`,
              [JSON.stringify(['workbench:view', 'members:view', 'members:edit', 'coaches:view'])],
              () => {
                db.run(
                  `UPDATE roles SET permissions = ? WHERE code = 'user'`,
                  [JSON.stringify(['workbench:view', 'members:view'])],
                  () => {
                    db.run(
                      `INSERT OR IGNORE INTO roles (name, code, description, permissions) VALUES 
                       ('BOSS', 'boss', '系统最高权限', ?)`,
                      [JSON.stringify(['*'])],
                      () => {
                        console.log('角色权限更新完成')
                        resolve()
                      }
                    )
                  }
                )
              }
            )
          }
        )
      })
    }

    const deptsExist = await new Promise<boolean>((resolve) => {
      db.get('SELECT COUNT(*) as count FROM departments', (err, row) => {
        if (err) {
          resolve(false)
          return
        }
        resolve(row!.count > 0)
      })
    })

    if (!deptsExist) {
      await new Promise<void>((resolve) => {
        db.run(
          `INSERT INTO departments (name, parent_id, manager, sort_order) VALUES 
           ('总公司', 0, '张总', 0),
           ('技术部', 1, '李技术', 1),
           ('人事部', 1, '王人事', 2),
           ('财务部', 1, '赵财务', 3),
           ('前端开发组', 2, '钱前端', 1),
           ('后端开发组', 2, '孙后端', 2)`,
          () => resolve()
        )
      })
      console.log('部门初始化完成')
    }

    const usersExist = await new Promise<boolean>((resolve) => {
      db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
        if (err) {
          resolve(false)
          return
        }
        resolve(row!.count > 0)
      })
    })

    if (!usersExist) {
      const hashedPassword = await bcrypt.hash('admin123', 10)
      await new Promise<void>((resolve) => {
        db.run(
          `INSERT INTO users (username, nickname, password, phone, department_id, role_id, status) VALUES 
           ('admin', '超级管理员', ?, '13800138000', 1, 1, 1),
           ('liuzheming', '刘明哲', ?, '13800138001', 1, 3, 1),
           ('gaobinmei', '高斌梅', ?, '13800138002', 1, 3, 1),
           ('wangzhiqiang', '王志强', ?, '13800138003', 1, 3, 1)`,
          [hashedPassword, hashedPassword, hashedPassword, hashedPassword],
          () => resolve()
        )
      })
      console.log('用户初始化完成，默认账号: admin，密码: admin123')
      console.log('教练账号: liuzheming, gaobinmei, wangzhiqiang，密码: admin123')
    }
  })
}

initDatabase()
