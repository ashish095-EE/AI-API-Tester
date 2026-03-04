import { NavLink, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Zap, LayoutDashboard, FolderOpen, ChevronRight,
  Target, TestTube, Settings, LogOut, ArrowLeft
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { mockProjects } from '../../data/mockData'

function NavItem({ to, icon: Icon, label, end = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
          isActive
            ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
        }`
      }
    >
      <Icon size={16} className="flex-shrink-0" />
      {label}
    </NavLink>
  )
}

export default function Sidebar() {
  const { projectId } = useParams()
  const { user, logout } = useApp()
  const navigate = useNavigate()

  const currentProject = projectId
    ? mockProjects.find((p) => p.id === projectId)
    : null

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase()
    : 'U'

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="fixed top-0 left-0 h-screen w-60 bg-slate-950 border-r border-slate-800/80 flex flex-col z-30"
    >
      {/* Logo */}
      <div className="px-4 py-5 border-b border-slate-800/60">
        <NavLink to="/dashboard" className="flex items-center gap-2.5 group">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-900/40">
            <Zap size={16} className="text-white" strokeWidth={2.5} />
          </div>
          <span className="text-sm font-bold text-slate-100 group-hover:text-white transition-colors">
            RegTest<span className="gradient-text"> AI</span>
          </span>
        </NavLink>
      </div>

      {/* Workspace */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-800/60">
          <div className="h-5 w-5 rounded-md bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center flex-shrink-0">
            <span className="text-[9px] font-bold text-white">{initials[0]}</span>
          </div>
          <span className="text-xs text-slate-400 font-medium truncate">{user?.workspace}</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
        <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" end />
        <NavItem to="/dashboard" icon={FolderOpen} label="Projects" />

        {currentProject && (
          <>
            <div className="pt-4 pb-2 px-1">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-300 transition-colors mb-3"
              >
                <ArrowLeft size={12} />
                All Projects
              </button>
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="h-2 w-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: currentProject.color }}
                />
                <span className="text-xs font-semibold text-slate-300 truncate">
                  {currentProject.name}
                </span>
              </div>
            </div>
            <NavItem
              to={`/projects/${currentProject.id}`}
              icon={LayoutDashboard}
              label="Overview"
              end
            />
            <NavItem
              to={`/projects/${currentProject.id}#targets`}
              icon={Target}
              label="API Targets"
            />
            <NavItem
              to={`/projects/${currentProject.id}#suites`}
              icon={TestTube}
              label="Test Suites"
            />
          </>
        )}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-4 space-y-0.5 border-t border-slate-800/60 pt-3">
        <NavItem to="/settings" icon={Settings} label="Settings" />
        <button
          onClick={() => { logout(); navigate('/auth') }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-all duration-150"
        >
          <LogOut size={16} />
          Sign out
        </button>

        {/* User */}
        <div className="flex items-center gap-2.5 px-3 py-2.5 mt-1">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-white">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-300 truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
        </div>
      </div>
    </motion.aside>
  )
}
