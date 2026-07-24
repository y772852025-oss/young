## 1. Architecture Design

```mermaid
flowchart TB
    subgraph Frontend
        FE["React + TypeScript + Tailwind CSS"]
        Router["React Router DOM"]
        State["Zustand State Management"]
        Icons["Lucide React Icons"]
    end
    
    subgraph Backend
        API["Express.js Backend"]
        Auth["JWT Authentication"]
    end
    
    subgraph Database
        DB["SQLite"]
    end
    
    FE -->|HTTP Requests| API
    API -->|CRUD Operations| DB
    FE -.->|Local Storage| Auth
```

## 2. Technology Description

- **Frontend**: React@18 + TypeScript + Tailwind CSS@3
- **Initialization Tool**: vite-init
- **Build Tool**: Vite
- **Backend**: Express.js@4 + TypeScript
- **Database**: SQLite (开发环境) / PostgreSQL (生产环境)
- **Authentication**: JWT (JSON Web Token)
- **State Management**: Zustand
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **HTTP Client**: Axios

## 3. Route Definitions

| Route | Purpose | Authentication Required |
|-------|---------|------------------------|
| /login | 登录页面 | No |
| / | 系统首页 | Yes |
| /users | 用户管理页面 | Yes |
| /roles | 角色管理页面 | Yes |
| /departments | 部门管理页面 | Yes |
| /logs | 操作日志页面 | Yes |

## 4. API Definitions

### 4.1 Auth API

#### POST /api/auth/login
**Request:**
```typescript
{
  username: string;
  password: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  message: string;
  data: {
    token: string;
    user: {
      id: number;
      username: string;
      nickname: string;
      role: string;
      department: string;
    };
  };
}
```

#### POST /api/auth/logout
**Request:** Header `Authorization: Bearer {token}`

**Response:**
```typescript
{
  success: boolean;
  message: string;
}
```

### 4.2 Users API

#### GET /api/users
**Request:**
```typescript
{
  page: number;
  pageSize: number;
  keyword?: string;
  departmentId?: number;
  status?: number;
}
```

**Response:**
```typescript
{
  success: boolean;
  data: {
    list: User[];
    total: number;
  };
}
```

#### POST /api/users
**Request:**
```typescript
{
  username: string;
  nickname: string;
  password: string;
  phone: string;
  departmentId: number;
  roleId: number;
  status: number;
}
```

**Response:**
```typescript
{
  success: boolean;
  message: string;
  data: User;
}
```

#### PUT /api/users/:id
**Request:** Same as POST (password optional)

**Response:** Same as POST

#### DELETE /api/users/:id
**Response:**
```typescript
{
  success: boolean;
  message: string;
}
```

#### PUT /api/users/:id/status
**Request:**
```typescript
{
  status: number;
}
```

**Response:** Same as DELETE

### 4.3 Roles API

#### GET /api/roles
**Request:**
```typescript
{
  page: number;
  pageSize: number;
  keyword?: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  data: {
    list: Role[];
    total: number;
  };
}
```

#### POST /api/roles
**Request:**
```typescript
{
  name: string;
  code: string;
  description: string;
  permissions: string[];
}
```

**Response:**
```typescript
{
  success: boolean;
  message: string;
  data: Role;
}
```

#### PUT /api/roles/:id
**Request:** Same as POST

**Response:** Same as POST

#### DELETE /api/roles/:id
**Response:**
```typescript
{
  success: boolean;
  message: string;
}
```

### 4.4 Departments API

#### GET /api/departments
**Request:**
```typescript
{
  page: number;
  pageSize: number;
  keyword?: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  data: {
    list: Department[];
    total: number;
  };
}
```

#### GET /api/departments/tree
**Response:**
```typescript
{
  success: boolean;
  data: DepartmentTree[];
}
```

#### POST /api/departments
**Request:**
```typescript
{
  name: string;
  parentId?: number;
  manager?: string;
  sortOrder: number;
}
```

**Response:**
```typescript
{
  success: boolean;
  message: string;
  data: Department;
}
```

#### PUT /api/departments/:id
**Request:** Same as POST

**Response:** Same as POST

#### DELETE /api/departments/:id
**Response:**
```typescript
{
  success: boolean;
  message: string;
}
```

### 4.5 Logs API

#### GET /api/logs
**Request:**
```typescript
{
  page: number;
  pageSize: number;
  operator?: string;
  module?: string;
  startTime?: string;
  endTime?: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  data: {
    list: Log[];
    total: number;
  };
}
```

#### GET /api/logs/:id
**Response:**
```typescript
{
  success: boolean;
  data: Log;
}
```

## 5. Server Architecture Diagram

```mermaid
flowchart TD
    subgraph Controller
        AuthController["auth.controller.ts"]
        UserController["user.controller.ts"]
        RoleController["role.controller.ts"]
        DeptController["dept.controller.ts"]
        LogController["log.controller.ts"]
    end
    
    subgraph Service
        AuthService["auth.service.ts"]
        UserService["user.service.ts"]
        RoleService["role.service.ts"]
        DeptService["dept.service.ts"]
        LogService["log.service.ts"]
    end
    
    subgraph Middleware
        AuthMiddleware["auth.middleware.ts"]
        LoggerMiddleware["logger.middleware.ts"]
    end
    
    subgraph Repository
        UserRepo["user.repository.ts"]
        RoleRepo["role.repository.ts"]
        DeptRepo["dept.repository.ts"]
        LogRepo["log.repository.ts"]
    end
    
    subgraph Database
        SQLite["SQLite Database"]
    end
    
    AuthController --> AuthService
    UserController --> UserService
    RoleController --> RoleService
    DeptController --> DeptService
    LogController --> LogService
    
    AuthService --> UserRepo
    UserService --> UserRepo
    UserService --> RoleRepo
    UserService --> DeptRepo
    RoleService --> RoleRepo
    DeptService --> DeptRepo
    LogService --> LogRepo
    
    UserRepo --> SQLite
    RoleRepo --> SQLite
    DeptRepo --> SQLite
    LogRepo --> SQLite
    
    AuthMiddleware --> AuthService
    LoggerMiddleware --> LogService
```

## 6. Data Model

### 6.1 Data Model Definition

```mermaid
erDiagram
    USERS ||--o{ ROLES : "belongs_to"
    USERS ||--o{ DEPARTMENTS : "belongs_to"
    ROLES ||--o{ PERMISSIONS : "has_many"
    LOGS ||--o{ USERS : "performed_by"
    
    USERS {
        integer id PK
        string username UK
        string nickname
        string password
        string phone
        integer department_id FK
        integer role_id FK
        integer status
        datetime created_at
        datetime updated_at
    }
    
    ROLES {
        integer id PK
        string name
        string code UK
        string description
        text permissions
        datetime created_at
        datetime updated_at
    }
    
    DEPARTMENTS {
        integer id PK
        string name
        integer parent_id FK
        string manager
        integer sort_order
        datetime created_at
        datetime updated_at
    }
    
    LOGS {
        integer id PK
        integer operator_id FK
        string operator_name
        datetime operation_time
        string module
        string operation_type
        string operation_content
        string ip_address
        integer status
        datetime created_at
    }
```

### 6.2 Data Definition Language

#### users table
```sql
CREATE TABLE users (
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
);
```

#### roles table
```sql
CREATE TABLE roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(50) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    description VARCHAR(255),
    permissions TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### departments table
```sql
CREATE TABLE departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    parent_id INTEGER DEFAULT 0,
    manager VARCHAR(50),
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### logs table
```sql
CREATE TABLE logs (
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
);
```

#### Indexes
```sql
CREATE INDEX idx_users_department ON users(department_id);
CREATE INDEX idx_users_role ON users(role_id);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_departments_parent ON departments(parent_id);
CREATE INDEX idx_logs_operator ON logs(operator_id);
CREATE INDEX idx_logs_module ON logs(module);
CREATE INDEX idx_logs_time ON logs(operation_time);
```

#### Initial Data
```sql
INSERT INTO roles (name, code, description, permissions) VALUES 
('超级管理员', 'super_admin', '系统超级管理员', '["users", "roles", "departments", "logs"]'),
('管理员', 'admin', '系统管理员', '["users", "roles", "departments", "logs"]'),
('普通用户', 'user', '普通用户', '[]');

INSERT INTO departments (name, parent_id, manager, sort_order) VALUES 
('总公司', 0, '张总', 0),
('技术部', 1, '李技术', 1),
('人事部', 1, '王人事', 2),
('财务部', 1, '赵财务', 3),
('前端开发组', 2, '钱前端', 1),
('后端开发组', 2, '孙后端', 2);

INSERT INTO users (username, nickname, password, phone, department_id, role_id, status) VALUES 
('admin', '超级管理员', '$2b$10$N9qo8uLOickgx2ZMRZoMye.IjzqAKL9xL5jvMFVdNJHvGCgTq/VEq', '13800138000', 1, 1, 1);
```
