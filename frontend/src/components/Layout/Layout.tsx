import { ReactNode, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Map, ClipboardList, BookUser, Trophy, MessageSquare,
  LogOut, Menu, X, Plus, User, ChevronDown
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

const navItems = [
  { to: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/map', label: 'Carte', icon: Map },
  { to: '/actions', label: 'Actions', icon: ClipboardList },
  { to: '/contacts', label: 'Contacts VIP', icon: BookUser },
  { to: '/gamification', label: 'Classement', icon: Trophy },
  { to: '/chat', label: 'Chat', icon: MessageSquare },
]

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const NavLink = ({ to, label, icon: Icon }: (typeof navItems)[0]) => {
    const active = location.pathname.startsWith(to)
    return (
      <Link
        to={to}
        onClick={() => setSidebarOpen(false)}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
          ${active
            ? 'bg-primary-600 text-white shadow-md'
            : 'text-gray-300 hover:bg-white/10 hover:text-white'}`}
      >
        <Icon size={20} />
        <span>{label}</span>
      </Link>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-gradient-to-b from-primary-900 to-primary-800 z-40
          transform transition-transform duration-300 lg:translate-x-0 lg:static lg:flex lg:flex-col
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🗳️</span>
            <span className="text-white font-bold text-xl tracking-tight">Campania</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/70 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => <NavLink key={item.to} {...item} />)}
        </nav>

        {/* User info */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold text-sm">
              {user?.first_name?.[0] || user?.username?.[0] || '?'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">
                {user?.first_name ? `${user.first_name} ${user.last_name}` : user?.username}
              </p>
              <p className="text-primary-300 text-xs flex items-center gap-1">
                <span>⭐</span> {user?.points ?? 0} pts
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link
              to="/profile"
              className="flex-1 flex items-center justify-center gap-1 text-xs text-primary-300 hover:text-white py-1.5 rounded-lg hover:bg-white/10 transition-colors"
            >
              <User size={14} /> Profil
            </Link>
            <button
              onClick={handleLogout}
              className="flex-1 flex items-center justify-center gap-1 text-xs text-primary-300 hover:text-red-400 py-1.5 rounded-lg hover:bg-white/10 transition-colors"
            >
              <LogOut size={14} /> Déconnexion
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar mobile */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 sticky top-0 z-20">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg text-gray-600 hover:bg-gray-100">
            <Menu size={22} />
          </button>
          <span className="font-bold text-primary-800 flex items-center gap-1">
            🗳️ Campania
          </span>
          <Link to="/actions/new" className="p-2 rounded-lg bg-primary-600 text-white">
            <Plus size={20} />
          </Link>
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
