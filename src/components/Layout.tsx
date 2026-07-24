import { useState } from 'react'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

interface LayoutProps {
  children: React.ReactNode
  currentPath: string
  onNavigate: (path: string) => void
}

export default function Layout({ children, currentPath, onNavigate }: LayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="min-h-screen bg-white">
      <Sidebar
        currentPath={currentPath}
        onNavigate={onNavigate}
      />
      <TopBar sidebarCollapsed={sidebarCollapsed} />
      <main
        className={`transition-all duration-300 pt-16 ${
          sidebarCollapsed ? 'ml-16' : 'ml-56'
        }`}
      >
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
