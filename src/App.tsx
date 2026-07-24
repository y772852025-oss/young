import { useState, useEffect } from 'react'
import { BrowserRouter } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Workbench from './pages/Workbench'
import Users from './pages/Users'
import Coaches from './pages/Coaches'
import CoachDetail from './pages/CoachDetail'
import Members from './pages/Members'
import Roles from './pages/Roles'
import Departments from './pages/Departments'
import Logs from './pages/Logs'
import Settings from './pages/Settings'
import Layout from './components/Layout'
import useAuthStore from './store/authStore'

export default function App() {
  const [currentPath, setCurrentPath] = useState('/')
  const { isAuthenticated } = useAuthStore()

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const handleNavigate = (path: string) => {
    setCurrentPath(path)
    window.history.pushState({}, '', path)
  }

  const renderPage = () => {
    const coachDetailMatch = currentPath.match(/^\/coaches\/(\d+)$/)
    if (coachDetailMatch) {
      const coachId = parseInt(coachDetailMatch[1], 10)
      return <CoachDetail coachId={coachId} onNavigate={handleNavigate} />
    }

    switch (currentPath) {
      case '/':
        return <Workbench />
      case '/workbench':
        return <Workbench />
      case '/dashboard':
        return <Dashboard />
      case '/users':
        return <Users />
      case '/coaches':
        return <Coaches onNavigate={handleNavigate} />
      case '/members':
        return <Members />
      case '/roles':
        return <Roles />
      case '/departments':
        return <Departments />
      case '/logs':
        return <Logs />
      case '/settings':
        return <Settings />
      default:
        return <Dashboard />
    }
  }

  if (!isAuthenticated) {
    return <Login onNavigate={handleNavigate} />
  }

  return (
    <BrowserRouter>
      <Layout currentPath={currentPath} onNavigate={handleNavigate}>
        {renderPage()}
      </Layout>
    </BrowserRouter>
  )
}