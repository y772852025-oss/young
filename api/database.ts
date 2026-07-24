import sqlite3 from 'sqlite3'
import path from 'path'

const dbPath = path.join(__dirname, '../data/database.sqlite')
const db = new sqlite3.Database(dbPath)

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name VARCHAR(50) NOT NULL,
      code VARCHAR(50) UNIQUE NOT NULL,
      description VARCHAR(255),
      permissions TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name VARCHAR(100) NOT NULL,
      parent_id INTEGER DEFAULT 0,
      manager VARCHAR(50),
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username VARCHAR(50) UNIQUE NOT NULL,
      nickname VARCHAR(50),
      password VARCHAR(255) NOT NULL,
      phone VARCHAR(20),
      department_id INTEGER,
      role_id INTEGER,
      status INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      operator_id INTEGER,
      operator_name VARCHAR(50),
      operation_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      module VARCHAR(50),
      operation_type VARCHAR(50),
      operation_content TEXT,
      ip_address VARCHAR(50),
      status INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  db.run('CREATE INDEX IF NOT EXISTS idx_users_department ON users(department_id)')
  db.run('CREATE INDEX IF NOT EXISTS idx_users_role ON users(role_id)')
  db.run('CREATE INDEX IF NOT EXISTS idx_users_status ON users(status)')
  db.run('CREATE INDEX IF NOT EXISTS idx_departments_parent ON departments(parent_id)')
  db.run('CREATE INDEX IF NOT EXISTS idx_logs_operator ON logs(operator_id)')
  db.run('CREATE INDEX IF NOT EXISTS idx_logs_module ON logs(module)')
  db.run('CREATE INDEX IF NOT EXISTS idx_logs_time ON logs(operation_time)')
})

export default db
