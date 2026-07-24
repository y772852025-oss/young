import { useState } from 'react'
import { Save, Shield, Bell, Globe, Check } from 'lucide-react'
import Toast from '../components/Toast'

interface SiteSettings {
  siteName: string
  siteTitle: string
  siteDescription: string
  siteLogo: string
  copyright: string
}

interface SecuritySettings {
  sessionTimeout: number
  passwordExpireDays: number
  maxLoginAttempts: number
  enableCaptcha: boolean
  enableTwoFactor: boolean
}

interface NotificationSettings {
  enableEmailNotify: boolean
  enableSmsNotify: boolean
  notifyOnLogin: boolean
  notifyOnOperation: boolean
}

const defaultSiteSettings: SiteSettings = {
  siteName: 'TRAE',
  siteTitle: 'TRAE 管理后台',
  siteDescription: '企业级后台管理系统',
  siteLogo: '',
  copyright: '© 2026 TRAE. All rights reserved.'
}

const defaultSecuritySettings: SecuritySettings = {
  sessionTimeout: 30,
  passwordExpireDays: 90,
  maxLoginAttempts: 5,
  enableCaptcha: false,
  enableTwoFactor: false
}

const defaultNotificationSettings: NotificationSettings = {
  enableEmailNotify: false,
  enableSmsNotify: false,
  notifyOnLogin: false,
  notifyOnOperation: false
}

export default function Settings() {
  const [activeTab, setActiveTab] = useState<'site' | 'security' | 'notification'>('site')
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => {
    try {
      const saved = localStorage.getItem('siteSettings')
      if (saved) {
        return { ...defaultSiteSettings, ...JSON.parse(saved) }
      }
    } catch {
      console.warn('Failed to parse siteSettings')
    }
    return defaultSiteSettings
  })
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>(() => {
    try {
      const saved = localStorage.getItem('securitySettings')
      if (saved) {
        return { ...defaultSecuritySettings, ...JSON.parse(saved) }
      }
    } catch {
      console.warn('Failed to parse securitySettings')
    }
    return defaultSecuritySettings
  })
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(() => {
    try {
      const saved = localStorage.getItem('notificationSettings')
      if (saved) {
        return { ...defaultNotificationSettings, ...JSON.parse(saved) }
      }
    } catch {
      console.warn('Failed to parse notificationSettings')
    }
    return defaultNotificationSettings
  })
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' as const })

  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    setToast({ show: true, message, type })
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 800))
      localStorage.setItem('siteSettings', JSON.stringify(siteSettings))
      localStorage.setItem('securitySettings', JSON.stringify(securitySettings))
      localStorage.setItem('notificationSettings', JSON.stringify(notificationSettings))
      showToast('设置保存成功', 'success')
    } catch {
      showToast('保存失败，请重试', 'error')
    } finally {
      setSaving(false)
    }
  }

  const tabs = [
    { key: 'site' as const, label: '站点设置', icon: Globe },
    { key: 'security' as const, label: '安全设置', icon: Shield },
    { key: 'notification' as const, label: '通知设置', icon: Bell }
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">系统设置</h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-[#256EFF] text-white rounded-lg hover:bg-[#1E5EDB] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              保存中...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              保存设置
            </>
          )}
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
        <div className="border-b border-slate-200">
          <div className="flex">
            {tabs.map(tab => {
              const Icon = tab.icon
              const isActive = activeTab === tab.key
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors relative ${
                    isActive ? 'text-[#256EFF] bg-blue-50/50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#256EFF]" />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'site' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">基本信息</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">站点名称</label>
                    <input
                      type="text"
                      value={siteSettings.siteName}
                      onChange={(e) => setSiteSettings({ ...siteSettings, siteName: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">页面标题</label>
                    <input
                      type="text"
                      value={siteSettings.siteTitle}
                      onChange={(e) => setSiteSettings({ ...siteSettings, siteTitle: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">站点描述</label>
                    <textarea
                      value={siteSettings.siteDescription}
                      onChange={(e) => setSiteSettings({ ...siteSettings, siteDescription: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">版权信息</label>
                    <input
                      type="text"
                      value={siteSettings.copyright}
                      onChange={(e) => setSiteSettings({ ...siteSettings, copyright: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">会话安全</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">会话超时时间（分钟）</label>
                    <input
                      type="number"
                      min="5"
                      max="1440"
                      value={securitySettings.sessionTimeout}
                      onChange={(e) => setSecuritySettings({ ...securitySettings, sessionTimeout: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">密码过期天数</label>
                    <input
                      type="number"
                      min="7"
                      max="365"
                      value={securitySettings.passwordExpireDays}
                      onChange={(e) => setSecuritySettings({ ...securitySettings, passwordExpireDays: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">最大登录尝试次数</label>
                    <input
                      type="number"
                      min="3"
                      max="20"
                      value={securitySettings.maxLoginAttempts}
                      onChange={(e) => setSecuritySettings({ ...securitySettings, maxLoginAttempts: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">验证设置</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={securitySettings.enableCaptcha}
                      onChange={(e) => setSecuritySettings({ ...securitySettings, enableCaptcha: e.target.checked })}
                      className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <span className="text-gray-700">启用登录验证码</span>
                    <span className="text-xs text-gray-500 ml-auto">防止暴力破解</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={securitySettings.enableTwoFactor}
                      onChange={(e) => setSecuritySettings({ ...securitySettings, enableTwoFactor: e.target.checked })}
                      className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <span className="text-gray-700">启用双因素认证</span>
                    <span className="text-xs text-gray-500 ml-auto">增强账户安全</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notification' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">通知渠道</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={notificationSettings.enableEmailNotify}
                      onChange={(e) => setNotificationSettings({ ...notificationSettings, enableEmailNotify: e.target.checked })}
                      className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <span className="text-gray-700">启用邮件通知</span>
                    <span className="text-xs text-gray-500 ml-auto">发送邮件提醒</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={notificationSettings.enableSmsNotify}
                      onChange={(e) => setNotificationSettings({ ...notificationSettings, enableSmsNotify: e.target.checked })}
                      className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <span className="text-gray-700">启用短信通知</span>
                    <span className="text-xs text-gray-500 ml-auto">发送短信提醒</span>
                  </label>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">通知事件</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={notificationSettings.notifyOnLogin}
                      onChange={(e) => setNotificationSettings({ ...notificationSettings, notifyOnLogin: e.target.checked })}
                      className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <span className="text-gray-700">登录通知</span>
                    <span className="text-xs text-gray-500 ml-auto">用户登录时发送通知</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={notificationSettings.notifyOnOperation}
                      onChange={(e) => setNotificationSettings({ ...notificationSettings, notifyOnOperation: e.target.checked })}
                      className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <span className="text-gray-700">重要操作通知</span>
                    <span className="text-xs text-gray-500 ml-auto">敏感操作时发送通知</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Toast show={toast.show} message={toast.message} type={toast.type} onClose={() => setToast({ ...toast, show: false })} />
    </div>
  )
}