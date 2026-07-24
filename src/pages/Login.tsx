import { useState, useEffect } from 'react'
import { User, Lock, Eye, EyeOff } from 'lucide-react'
import { AuthAPI } from '../api/auth'
import useAuthStore from '../store/authStore'
import bgLogin from '../assets/bg-login.jpg'
import logo from '../assets/logo.svg'
import { getSiteSettings } from '../utils/settings'

interface LoginProps {
  onNavigate: (path: string) => void
}

export default function Login({ onNavigate }: LoginProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [siteName, setSiteName] = useState('Young GYM')

  useEffect(() => {
    const settings = getSiteSettings()
    setSiteName(settings.siteName || 'Young GYM')
  }, [])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuthStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!username.trim()) {
      setError('请输入账号')
      return
    }

    if (!password.trim()) {
      setError('请输入密码')
      return
    }

    setLoading(true)

    try {
      const response = await AuthAPI.login(username, password)
      if (response.data.success) {
        login(response.data.data.token, response.data.data.user)
        onNavigate('/workbench')
      } else {
        setError(response.data.message)
      }
    } catch (err: any) {
      setError(err.response?.data?.message || '登录失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-cover bg-center" style={{ backgroundImage: `url(${bgLogin})` }}>
      <div className="bg-white/70 backdrop-blur-lg rounded-xl shadow-2xl w-full max-w-md mx-4 p-8">
        <div className="text-center mb-8">
          <img src={logo} className="w-16 h-16 mx-auto mb-4" alt="TRAE Logo" />
          <h1 className="text-2xl font-bold text-gray-800">{siteName}</h1>
          <p className="text-gray-500 mt-2">请登录您的账号</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">账号</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value)
                  setError('')
                }}
                placeholder="请输入账号"
                className="w-full pl-10 pr-4 py-3 bg-white/50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">密码</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setError('')
                }}
                placeholder="请输入密码"
                className="w-full pl-10 pr-12 py-3 bg-white/50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-500 text-sm">
              <span className="w-4 h-4 rounded-full bg-red-100 flex items-center justify-center">
                <span className="text-xs">!</span>
              </span>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#256EFF] text-white font-medium rounded-lg hover:bg-[#1E5EDB] focus:ring-2 focus:ring-[#256EFF] focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '登录中...' : '登录'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>默认账号：admin</p>
          <p>默认密码：admin123</p>
        </div>
      </div>
    </div>
  )
}
