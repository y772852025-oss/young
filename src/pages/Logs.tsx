import { useEffect, useState } from 'react'
import { Search, RefreshCw, Eye, ChevronDown } from 'lucide-react'
import { LogsAPI } from '../api/logs'
import Modal from '../components/Modal'
import Pagination from '../components/Pagination'

interface Log {
  id: number
  operator_id: number
  operator_name: string
  operation_time: string
  module: string
  operation_type: string
  operation_content: string
  ip_address: string
  status: number
  created_at: string
}

const moduleOptions = [
  { value: '认证', label: '认证' },
  { value: '用户管理', label: '用户管理' },
  { value: '角色管理', label: '角色管理' },
  { value: '部门管理', label: '部门管理' },
  { value: '操作日志', label: '操作日志' }
]

const operationTypeOptions = [
  { value: '登录', label: '登录' },
  { value: '退出', label: '退出' },
  { value: '新增', label: '新增' },
  { value: '编辑', label: '修改' },
  { value: '删除', label: '删除' },
  { value: '启用', label: '启用' },
  { value: '禁用', label: '禁用' }
]

export default function Logs() {
  const [logs, setLogs] = useState<Log[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [operator, setOperator] = useState('')
  const [module, setModule] = useState('')
  const [operationType, setOperationType] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')

  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedLog, setSelectedLog] = useState<Log | null>(null)

  const fetchLogs = async () => {
    setLoading(true)
    try {
      const response = await LogsAPI.getAllLogs({
        page: currentPage,
        pageSize,
        operator: operator || undefined,
        module: module || undefined,
        operationType: operationType || undefined,
        startTime: startTime || undefined,
        endTime: endTime || undefined
      })
      if (response.data.success) {
        setLogs(response.data.data.list)
        setTotal(response.data.data.total)
      }
    } catch (error) {
      console.error('获取日志列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [currentPage, operator, module, operationType, startTime, endTime])

  const handleViewDetail = (log: Log) => {
    setSelectedLog(log)
    setShowDetailModal(true)
  }

  const handleReset = () => {
    setOperator('')
    setModule('')
    setOperationType('')
    setStartTime('')
    setEndTime('')
    setCurrentPage(1)
  }

  const getModuleLabel = (moduleValue: string) => {
    return moduleOptions.find(o => o.value === moduleValue)?.label || moduleValue
  }

  const getOperationTypeLabel = (typeValue: string) => {
    return operationTypeOptions.find(o => o.value === typeValue)?.label || typeValue
  }

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">操作日志</h1>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 mb-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={operator}
              onChange={(e) => {
                setOperator(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="搜索操作人"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div className="relative">
            <select
              value={module}
              onChange={(e) => {
                setModule(e.target.value)
                setCurrentPage(1)
              }}
              className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
            >
              <option value="">全部模块</option>
              {moduleOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={operationType}
              onChange={(e) => {
                setOperationType(e.target.value)
                setCurrentPage(1)
              }}
              className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
            >
              <option value="">全部类型</option>
              {operationTypeOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          <div className="relative">
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => {
                setStartTime(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="开始时间"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div className="relative">
            <input
              type="datetime-local"
              value={endTime}
              onChange={(e) => {
                setEndTime(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="结束时间"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              重置
            </button>

            <button
              onClick={() => {
                setCurrentPage(1)
                fetchLogs()
              }}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              刷新
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作时间</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作人</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作模块</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作类型</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作内容</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">IP地址</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-gray-500">加载中...</td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-gray-500">暂无数据</td>
              </tr>
            ) : (
              logs.map(log => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {new Date(log.operation_time).toLocaleString('zh-CN')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{log.operator_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                      {getModuleLabel(log.module)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded ${
                      log.operation_type === '登录' ? 'bg-primary-100 text-primary-700' :
                      log.operation_type === '退出' ? 'bg-gray-100 text-gray-700' :
                      log.operation_type === '新增' ? 'bg-green-100 text-green-700' :
                      log.operation_type === '编辑' ? 'bg-blue-100 text-blue-700' :
                      log.operation_type === '删除' ? 'bg-red-100 text-red-700' :
                      log.operation_type === '启用' ? 'bg-green-100 text-green-700' :
                      log.operation_type === '禁用' ? 'bg-orange-100 text-orange-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {getOperationTypeLabel(log.operation_type)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate" title={log.operation_content}>
                    {log.operation_content}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-gray-500">{log.ip_address}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded ${
                      log.status === 1 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {log.status === 1 ? '成功' : '失败'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleViewDetail(log)}
                      className="text-primary-600 hover:text-primary-800"
                      title="查看详情"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <span className="text-sm text-gray-500">共 {total} 条记录</span>
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </div>
      </div>

      <Modal isOpen={showDetailModal} onClose={() => setShowDetailModal(false)} title="日志详情">
        {selectedLog && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">日志ID</p>
                <p className="text-gray-800 font-medium">{selectedLog.id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">操作人</p>
                <p className="text-gray-800 font-medium">{selectedLog.operator_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">操作模块</p>
                <p className="text-gray-800 font-medium">{getModuleLabel(selectedLog.module)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">操作类型</p>
                <p className="text-gray-800 font-medium">{getOperationTypeLabel(selectedLog.operation_type)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">IP地址</p>
                <p className="text-gray-800 font-medium font-mono">{selectedLog.ip_address}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">状态</p>
                <p className={`font-medium ${selectedLog.status === 1 ? 'text-green-600' : 'text-red-600'}`}>
                  {selectedLog.status === 1 ? '成功' : '失败'}
                </p>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-500">操作时间</p>
              <p className="text-gray-800 font-medium">{new Date(selectedLog.operation_time).toLocaleString('zh-CN')}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">操作内容</p>
              <p className="text-gray-800">{selectedLog.operation_content}</p>
            </div>
            <div className="flex justify-end pt-4">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 text-white bg-[#256EFF] rounded-lg hover:bg-[#1E5EDB] transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}