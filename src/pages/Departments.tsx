import { useEffect, useState } from 'react'
import { Plus, Search, Edit, Trash2, RefreshCw, ChevronRight, ChevronDown, Building2, User } from 'lucide-react'
import { DepartmentsAPI } from '../api/departments'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Toast from '../components/Toast'

interface Department {
  id: number
  name: string
  parent_id: number
  manager: string
  sort_order: number
  created_at: string
  children?: Department[]
}

export default function Departments() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedIds, setExpandedIds] = useState<number[]>([])
  const [selectedDept, setSelectedDept] = useState<Department | null>(null)

  const [keyword, setKeyword] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [editingDept, setEditingDept] = useState<Department | null>(null)
  const [deleteDeptId, setDeleteDeptId] = useState<number | null>(null)
  const [parentDeptId, setParentDeptId] = useState<number | null>(null)

  const [toast, setToast] = useState({ show: false, message: '', type: 'success' as const })

  const [formData, setFormData] = useState({
    name: '',
    manager: '',
    sort_order: 0
  })

  const fetchDepartments = async () => {
    setLoading(true)
    try {
      const response = await DepartmentsAPI.getDepartmentTree()
      if (response.data.success) {
        setDepartments(response.data.data)
        if (!selectedDept && response.data.data.length > 0) {
          setSelectedDept(response.data.data[0])
        }
      }
    } catch (error) {
      console.error('获取部门列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDepartments()
  }, [])

  const toggleExpand = (id: number) => {
    setExpandedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const handleAdd = (parentId: number | null = null) => {
    setEditingDept(null)
    setParentDeptId(parentId)
    setFormData({ name: '', manager: '', sort_order: 0 })
    setShowModal(true)
  }

  const handleEdit = (dept: Department) => {
    setEditingDept(dept)
    setParentDeptId(dept.parent_id)
    setFormData({ name: dept.name, manager: dept.manager, sort_order: dept.sort_order })
    setShowModal(true)
  }

  const handleDelete = (deptId: number) => {
    setDeleteDeptId(deptId)
    setShowConfirm(true)
  }

  const handleSave = async () => {
    if (!formData.name.trim()) {
      showToast('请输入部门名称', 'error')
      return
    }

    try {
      if (editingDept) {
        await DepartmentsAPI.updateDepartment(editingDept.id, {
          name: formData.name,
          manager: formData.manager,
          sort_order: formData.sort_order
        })
        showToast('更新成功', 'success')
      } else {
        await DepartmentsAPI.createDepartment({
          name: formData.name,
          parent_id: parentDeptId || 0,
          manager: formData.manager,
          sort_order: formData.sort_order
        })
        showToast('创建成功', 'success')
      }
      setShowModal(false)
      fetchDepartments()
    } catch (err: any) {
      showToast(err.response?.data?.message || '操作失败', 'error')
    }
  }

  const handleDeleteConfirm = async () => {
    if (deleteDeptId) {
      try {
        await DepartmentsAPI.deleteDepartment(deleteDeptId)
        showToast('删除成功', 'success')
        if (selectedDept?.id === deleteDeptId) {
          setSelectedDept(null)
        }
        fetchDepartments()
      } catch (err: any) {
        showToast(err.response?.data?.message || '删除失败', 'error')
      }
      setDeleteDeptId(null)
    }
  }

  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    setToast({ show: true, message, type })
  }

  const renderTree = (items: Department[], level = 0) => {
    return items.map(dept => (
      <div key={dept.id}>
        <div
          onClick={() => setSelectedDept(dept)}
          className={`flex items-center gap-2 p-2.5 cursor-pointer transition-colors rounded-lg ${
            selectedDept?.id === dept.id
              ? 'bg-primary-50 text-primary-700'
              : 'hover:bg-gray-50 text-gray-700'
          }`}
          style={{ paddingLeft: `${level * 16 + 12}px` }}
        >
          {dept.children && dept.children.length > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleExpand(dept.id)
              }}
              className="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-600"
            >
              {expandedIds.includes(dept.id) ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          )}
          {(!dept.children || dept.children.length === 0) && (
            <span className="w-5" />
          )}

          <Building2 className={`w-4 h-4 ${selectedDept?.id === dept.id ? 'text-primary-600' : 'text-gray-400'}`} />
          <span className="flex-1 truncate">{dept.name}</span>
        </div>

        {dept.children && dept.children.length > 0 && expandedIds.includes(dept.id) && (
          <div className="overflow-hidden">
            {renderTree(dept.children, level + 1)}
          </div>
        )}
      </div>
    ))
  }

  const filteredDepts = departments.filter(dept =>
    dept.name.includes(keyword) || dept.manager.includes(keyword)
  )

  const getParentDepartment = (id: number, depts: Department[]): Department | null => {
    for (const dept of depts) {
      if (dept.id === id) return dept
      if (dept.children) {
        const found = getParentDepartment(id, dept.children)
        if (found) return found
      }
    }
    return null
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">部门管理</h1>
        <button
          onClick={() => handleAdd()}
          className="flex items-center gap-2 px-4 py-2 bg-[#256EFF] text-white rounded-lg hover:bg-[#1E5EDB] transition-colors"
        >
          <Plus className="w-4 h-4" />
          新增顶级部门
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3">
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden h-full">
            <div className="p-4 border-b border-slate-200">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="搜索部门名称"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                />
              </div>
            </div>

            <div className="p-3 max-h-[calc(100vh-240px)] overflow-y-auto">
              {loading ? (
                <div className="py-12 text-center text-gray-400 text-sm">加载中...</div>
              ) : departments.length === 0 ? (
                <div className="py-12 text-center text-gray-400 text-sm">暂无部门数据</div>
              ) : (
                renderTree(filteredDepts)
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-9">
          {selectedDept ? (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-200 flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">{selectedDept.name}</h2>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      负责人：{selectedDept.manager || '-'}
                    </span>
                    <span>创建时间：{new Date(selectedDept.created_at).toLocaleString('zh-CN')}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleAdd(selectedDept.id)}
                    className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    新增子部门
                  </button>
                  <button
                    onClick={() => handleEdit(selectedDept)}
                    className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(selectedDept.id)}
                    className="px-3 py-1.5 text-sm text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors"
                  >
                    删除
                  </button>
                </div>
              </div>

              <div className="p-5">
                <h3 className="text-sm font-medium text-gray-700 mb-4">子部门列表</h3>
                {selectedDept.children && selectedDept.children.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">部门名称</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">部门负责人</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">排序权重</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">创建时间</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {selectedDept.children.map(child => (
                          <tr key={child.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">{child.name}</td>
                            <td className="px-4 py-3 text-sm text-gray-600">{child.manager || '-'}</td>
                            <td className="px-4 py-3 text-sm text-gray-600">{child.sort_order}</td>
                            <td className="px-4 py-3 text-sm text-gray-500">
                              {new Date(child.created_at).toLocaleString('zh-CN')}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleEdit(child)}
                                  className="text-primary-600 hover:text-primary-800"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleAdd(child.id)}
                                  className="text-green-600 hover:text-green-800"
                                  title="新增子部门"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDelete(child.id)}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400">暂无子部门</div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-12 text-center">
              <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">请在左侧选择一个部门查看详情</p>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingDept ? '编辑部门' : (parentDeptId ? '新增子部门' : '新增顶级部门')}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">部门名称</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">负责人</label>
            <input
              type="text"
              value={formData.manager}
              onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">排序权重</label>
            <input
              type="number"
              value={formData.sort_order}
              onChange={(e) => setFormData({ ...formData, sort_order: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setShowModal(false)}
              className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-white bg-[#256EFF] rounded-lg hover:bg-[#1E5EDB] transition-colors"
            >
              保存
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDeleteConfirm}
        title="确认删除"
        message="确定要删除该部门吗？如果该部门有子部门，需要先删除子部门。"
      />

      <Toast show={toast.show} message={toast.message} type={toast.type} onClose={() => setToast({ ...toast, show: false })} />
    </div>
  )
}
