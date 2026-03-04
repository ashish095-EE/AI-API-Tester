import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Plus, FolderOpen, Activity, CheckCircle2, Clock,
  TrendingUp, Play, ArrowRight, Zap, Calendar
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { mockProjects, mockStats } from '../data/mockData'
import { Badge, Button, Card, EmptyState } from '../components/ui'

// Animated stat card
function StatCard({ label, value, icon: Icon, trend, color = 'indigo', delay = 0 }) {
  const colors = {
    indigo: 'from-indigo-500/10 to-indigo-600/5 border-indigo-500/15 text-indigo-400',
    emerald: 'from-emerald-500/10 to-emerald-600/5 border-emerald-500/15 text-emerald-400',
    violet: 'from-violet-500/10 to-violet-600/5 border-violet-500/15 text-violet-400',
    amber: 'from-amber-500/10 to-amber-600/5 border-amber-500/15 text-amber-400',
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      className={`bg-gradient-to-br ${colors[color]} border rounded-2xl p-5`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`h-9 w-9 rounded-xl bg-gradient-to-br ${colors[color]} border flex items-center justify-center`}>
          <Icon size={18} />
        </div>
        {trend && (
          <span className="text-xs text-emerald-400 font-medium flex items-center gap-0.5">
            <TrendingUp size={11} /> {trend}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-white mb-0.5">{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
    </motion.div>
  )
}

// Pass rate circular indicator
function PassRateRing({ rate, size = 48 }) {
  const radius = 18
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (rate / 100) * circumference
  const color = rate >= 90 ? '#34d399' : rate >= 70 ? '#fbbf24' : '#fb7185'

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[10px] font-bold" style={{ color }}>{rate}%</span>
      </div>
    </div>
  )
}

// Project card
function ProjectCard({ project, index }) {
  const navigate = useNavigate()

  const statusConfig = {
    pass: { badge: 'pass', label: 'Passing' },
    fail: { badge: 'fail', label: 'Failing' },
    running: { badge: 'running', label: 'Running' },
  }
  const status = statusConfig[project.lastRunStatus] || statusConfig.pass

  const timeAgo = (date) => {
    const m = Math.floor((Date.now() - date) / 60000)
    if (m < 1) return 'just now'
    if (m < 60) return `${m}m ago`
    const h = Math.floor(m / 60)
    if (h < 24) return `${h}h ago`
    return `${Math.floor(h / 24)}d ago`
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 + index * 0.07, ease: 'easeOut' }}
      onClick={() => navigate(`/projects/${project.id}`)}
      className="group bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 cursor-pointer
        hover:border-slate-700/60 hover:bg-slate-900/80 hover:shadow-card card-hover"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div
            className="h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `${project.color}20`, border: `1px solid ${project.color}30` }}
          >
            <FolderOpen size={16} style={{ color: project.color }} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100 group-hover:text-white transition-colors">
              {project.name}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{project.description}</p>
          </div>
        </div>
        <Badge variant={status.badge} dot>{status.label}</Badge>
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-4 mb-4">
        <PassRateRing rate={project.passRate} />
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Pass rate</span>
            <span className="text-xs font-medium text-slate-300">{project.passRate}%</span>
          </div>
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${project.passRate}%` }}
              transition={{ duration: 0.8, delay: 0.3 + index * 0.07, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{
                backgroundColor: project.passRate >= 90 ? '#34d399' : project.passRate >= 70 ? '#fbbf24' : '#fb7185'
              }}
            />
          </div>
          <div className="flex gap-3 text-xs text-slate-500">
            <span>{project.targetsCount} targets</span>
            <span>·</span>
            <span>{project.suitesCount} suites</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-800/60">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Clock size={11} />
          {timeAgo(project.lastRunAt)}
        </div>
        <span className="text-xs text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
          View project <ArrowRight size={11} />
        </span>
      </div>
    </motion.div>
  )
}

// Recent activity item
function ActivityItem({ text, time, status, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay }}
      className="flex items-start gap-3 py-3 border-b border-slate-800/50 last:border-0"
    >
      <div className={`mt-0.5 h-2 w-2 rounded-full flex-shrink-0 ${
        status === 'pass' ? 'bg-emerald-400' : status === 'fail' ? 'bg-rose-400' : 'bg-blue-400'
      }`} />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-300 leading-relaxed">{text}</p>
        <p className="text-xs text-slate-600 mt-0.5">{time}</p>
      </div>
    </motion.div>
  )
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } }
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }

export default function DashboardPage() {
  const { user } = useApp()
  const navigate = useNavigate()

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const firstName = user?.name?.split(' ')[0] || 'there'

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen"
    >
      {/* Header */}
      <div className="px-8 pt-8 pb-6 border-b border-slate-800/60">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex items-end justify-between"
        >
          <div>
            <h1 className="text-2xl font-bold text-white">
              {greeting}, {firstName} ✦
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          <Button variant="gradient" icon={Plus} onClick={() => {}}>
            New Project
          </Button>
        </motion.div>
      </div>

      <div className="px-8 py-7">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <StatCard label="Total projects" value={mockStats.totalProjects} icon={FolderOpen} color="indigo" delay={0.05} />
          <StatCard label="Tests run today" value={mockStats.testsToday} icon={Play} trend="+12%" color="violet" delay={0.1} />
          <StatCard label="Average pass rate" value={`${mockStats.avgPassRate}%`} icon={CheckCircle2} trend="+3%" color="emerald" delay={0.15} />
          <StatCard label="Active schedules" value={mockStats.activeSchedules} icon={Calendar} color="amber" delay={0.2} />
        </div>

        {/* Main content */}
        <div className="flex gap-6">
          {/* Projects */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-200">Your Projects</h2>
              <button className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1">
                View all <ArrowRight size={12} />
              </button>
            </div>

            {mockProjects.length === 0 ? (
              <EmptyState
                icon={FolderOpen}
                title="No projects yet"
                description="Create your first project to start testing your APIs."
                action={<Button variant="gradient" icon={Plus} size="sm">New Project</Button>}
              />
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {mockProjects.map((project, i) => (
                  <ProjectCard key={project.id} project={project} index={i} />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar — Activity */}
          <div className="w-72 flex-shrink-0">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-200">Recent Activity</h2>
            </div>
            <Card className="p-4">
              <ActivityItem
                text="Edge Cases & Validation — 2 tests failed (Payments API)"
                time="5 hours ago"
                status="fail"
                delay={0.2}
              />
              <ActivityItem
                text="Happy Path Tests — all 7 tests passed"
                time="2 hours ago"
                status="pass"
                delay={0.25}
              />
              <ActivityItem
                text="Auth Flow Tests — scheduled run started"
                time="45 minutes ago"
                status="running"
                delay={0.3}
              />
              <ActivityItem
                text="Order Lifecycle Tests — 10/11 tests passed"
                time="6 hours ago"
                status="pass"
                delay={0.35}
              />
              <ActivityItem
                text="User CRUD suite — baseline updated"
                time="Yesterday"
                status="pass"
                delay={0.4}
              />
            </Card>

            {/* Quick tip */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.4 }}
              className="mt-4 p-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-violet-600/5 border border-indigo-500/15"
            >
              <div className="flex items-center gap-2 mb-2">
                <Zap size={14} className="text-indigo-400" />
                <span className="text-xs font-semibold text-indigo-300">Pro tip</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Upload an OpenAPI spec to generate a complete test suite in seconds using AI.
              </p>
              <button className="mt-2 text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium">
                Try it now →
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
