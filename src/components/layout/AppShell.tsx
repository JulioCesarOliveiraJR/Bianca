import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Home, Search, PlusCircle, Repeat, User, Bell, Shield, LogOut } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { getUnreadNotificationCount } from '../../lib/selectors'
import { Avatar } from '../ui/Avatar'

const navItems = [
  { to: '/dashboard', label: 'Início', icon: Home },
  { to: '/encontrar', label: 'Encontrar', icon: Search },
  { to: '/oferecer', label: 'Oferecer', icon: PlusCircle },
  { to: '/trocas', label: 'Trocas', icon: Repeat },
  { to: '/perfil', label: 'Perfil', icon: User },
]

export function AppShell() {
  const { currentUser, db, logout } = useApp()
  const navigate = useNavigate()

  if (!currentUser) return null

  const unread = getUnreadNotificationCount(db, currentUser.id)

  return (
    <div className="min-h-screen bg-[#f6f8f7] flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col border-r border-slate-100 bg-white px-4 py-6 sticky top-0 h-screen">
        <div className="flex items-center gap-2 px-2 mb-8">
          <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white font-display font-bold">H</div>
          <span className="font-display font-bold text-xl text-slate-800">Habili</span>
        </div>

        <nav className="flex-1 flex flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-500 hover:bg-slate-50'
                }`
              }
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
          <NavLink
            to="/notificacoes"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors relative ${
                isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-500 hover:bg-slate-50'
              }`
            }
          >
            <Bell size={19} />
            Notificações
            {unread > 0 && <span className="ml-auto bg-rose-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">{unread}</span>}
          </NavLink>
          <NavLink
            to="/seguranca"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-500 hover:bg-slate-50'
              }`
            }
          >
            <Shield size={19} />
            Segurança
          </NavLink>
        </nav>

        <button
          onClick={() => {
            logout()
            navigate('/')
          }}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:bg-slate-50 hover:text-rose-500 transition-colors mt-2"
        >
          <LogOut size={19} />
          Sair
        </button>

        <div className="flex items-center gap-3 px-2 pt-4 mt-4 border-t border-slate-100">
          <Avatar emoji={currentUser.avatarEmoji} size="sm" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate">{currentUser.nome}</p>
            <p className="text-xs text-slate-400 truncate">{currentUser.cidade}</p>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile top bar */}
        <header className="md:hidden sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-100 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center text-white font-display font-bold text-sm">H</div>
            <span className="font-display font-bold text-lg text-slate-800">Habili</span>
          </div>
          <div className="flex items-center gap-3">
            <NavLink to="/seguranca" className="text-slate-400">
              <Shield size={20} />
            </NavLink>
            <NavLink to="/notificacoes" className="relative text-slate-500">
              <Bell size={20} />
              {unread > 0 && <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">{unread}</span>}
            </NavLink>
          </div>
        </header>

        <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-6 pb-24 md:pb-10">
          <Outlet />
        </main>

        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-100 flex items-stretch pb-[env(safe-area-inset-bottom)]">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-semibold tap-highlight-none ${
                  isActive ? 'text-brand-600' : 'text-slate-400'
                }`
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
