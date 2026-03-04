import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Target, TestTube, Plus, Play, CheckCircle2, XCircle,
  ChevronRight, Globe, Key, Lock, Zap, ArrowRight, Clock,
  MoreHorizontal, Settings, Edit3
} from 'lucide-react'
import { mockProjects } from '../data/mockData'
import { Badge, Button, Card, EmptyState } from '../components/ui'

const methodColor = {
  GET: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
  POST: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20',
  PUT: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  PATCH: 'bg-violet-500/10 text-violet-400 border border-violet-500/20',
  DELETE: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
}

const authIcons = {
  bearer: Lock,
  api_key: Key,
  none: Globe,
  custom: Settings,
}

const TABS = ['Overview', 'API Targets', 'Test Suites']

function TargetRow({ target, index }) {
  const Icon = authIcons[target.authType] || Globe
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-slate-800/40 transition-colors group"
    >
      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md flex-shrink-0 ${methodColor[target.method]}`}>
        {target.method}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-200">{target.name}</p>
        <p className="text-xs text-slate-500 truncate mt-0.5 font-mono">{target.url}</p>
      </div>
      <div className="flex items-center gap-1.5 text-xs text-slate-500 flex-shrink-0">
        <Icon size={12} />
        <span className="capitalize">{target.authType.replace('_', ' ')}</span>
      </div>
      <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-slate-700/60">
        <MoreHorizontal size={14} className="text-slate-400" />
      </button>
    </motion.div>
  )
}

function SuiteCard({ suite, projectId, index }) {
  const navigate = useNavigate()
  const passRate = suite.passRate

  const timeAgo = (date) => {
    if (!date) return 'Never run'
    const m = Math.floor((Date.now() - date) / 60000)
    if (m < 1) return 'just now'
    if (m < 60) return `${m}m ago`
    const h = Math.floor(m / 60)
    if (h < 24) return `${h}h ago`
    return `${Math.floor(h / 24)}d ago`
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      onClick={() => navigate(`/projects/${projectId}/suites/${suite.id}`)}
      className="flex items-center gap-4 px-4 py-4 rounded-xl hover:bg-slate-800/40 cursor-pointer transition-colors group border border-transparent hover:border-slate-700/50"
    >
      <div className="h-9 w-9 rounded-xl bg-slate-800/60 border border-slate-700/50 flex items-center justify-center flex-shrink-0">
        <TestTube size={15} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">
          {suite.name}
        </p>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-xs text-slate-500">{suite.casesCount} test cases</span>
          <span className="text-slate-700">·</span>
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <Clock size={10} /> {timeAgo(suite.lastRunAt)}
          </span>
        </div>
      </div>

      {/* Pass rate bar */}
      <div className="w-28 flex-shrink-0">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-slate-500">Pass rate</span>
          <span className={`text-xs font-semibold ${
            passRate >= 90 ? 'text-emerald-400' : passRate >= 70 ? 'text-amber-400' : 'text-rose-400'
          }`}>
            {passRate}%
          </span>
        </div>
        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${passRate}%`,
              backgroundColor: passRate >= 90 ? '#34d399' : passRate >= 70 ? '#fbbf24' : '#fb7185'
            }}
          />
        </div>
      </div>

      {suite.lastRunStatus && (
        <Badge variant={suite.lastRunStatus} dot>
          {suite.lastRunStatus === 'pass' ? 'Passing' : suite.lastRunStatus === 'fail' ? 'Failing' : 'Running'}
        </Badge>
      )}

      <ChevronRight size={14} className="text-slate-600 group-hover:text-slate-400 transition-colors flex-shrink-0" />
    </motion.div>
  )
}

function OverviewTab({ project }) {
  const totalCases = project.suites.reduce((a, s) => a + s.casesCount, 0)
  const totalPassing = project.suites.reduce((a, s) => a + Math.round(s.casesCount * s.passRate / 100), 0)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'API Targets', value: project.targets.length, color: 'text-indigo-400' },
          { label: 'Test Suites', value: project.suites.length, color: 'text-violet-400' },
          { label: 'Total Test Cases', value: totalCases, color: 'text-slate-200' },
        ].map(({ label, value, color }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, duration: 0.3 }}
            className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-4 text-center"
          >
            <p className={`text-3xl font-bold ${color} mb-1`}>{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* AI Generate CTA */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.4 }}
        className="bg-gradient-to-r from-indigo-500/10 via-violet-500/5 to-indigo-500/10 border border-indigo-500/20 rounded-2xl p-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-glow">
              <Zap size={22} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-100">Generate tests with AI</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Upload an OpenAPI spec and let AI create edge cases, assertions, and invariants for you.
              </p>
            </div>
          </div>
          <Button variant="gradient" iconRight={ArrowRight} size="sm">
            Generate Now
          </Button>
        </div>
      </motion.div>
    </div>
  )
}

export default function ProjectPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('Overview')

  const project = mockProjects.find((p) => p.id === projectId)

  if (!project) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-slate-400">Project not found</p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen"
    >
      {/* Header */}
      <div className="px-8 pt-8 pb-0 border-b border-slate-800/60">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-5">
          <button onClick={() => navigate('/dashboard')} className="hover:text-slate-300 transition-colors">
            Dashboard
          </button>
          <ChevronRight size={12} />
          <span className="text-slate-300 font-medium">{project.name}</span>
        </div>

        {/* Project header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div
              className="h-12 w-12 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: `${project.color}20`, border: `1px solid ${project.color}30` }}
            >
              <Target size={22} style={{ color: project.color }} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">{project.name}</h1>
              <p className="text-sm text-slate-400 mt-0.5">{project.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={project.lastRunStatus === 'pass' ? 'pass' : 'fail'} dot>
              {project.lastRunStatus === 'pass' ? `${project.passRate}% passing` : `${project.passRate}% passing`}
            </Badge>
            <Button variant="secondary" size="sm" icon={Edit3}>
              Edit
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-0">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all duration-150 ${
                activeTab === tab
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-8 py-7">
        <AnimatePresence mode="wait">
          {activeTab === 'Overview' && (
            <motion.div key="overview" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              <OverviewTab project={project} />
            </motion.div>
          )}

          {activeTab === 'API Targets' && (
            <motion.div key="targets" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-slate-300">
                  {project.targets.length} endpoints configured
                </h2>
                <Button variant="secondary" size="sm" icon={Plus}>Add Target</Button>
              </div>
              <Card className="divide-y divide-slate-800/60 overflow-hidden p-2">
                {project.targets.map((target, i) => (
                  <TargetRow key={target.id} target={target} index={i} />
                ))}
              </Card>
            </motion.div>
          )}

          {activeTab === 'Test Suites' && (
            <motion.div key="suites" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-slate-300">
                  {project.suites.length} test suites
                </h2>
                <Button variant="secondary" size="sm" icon={Plus}>New Suite</Button>
              </div>
              <Card className="p-2">
                {project.suites.map((suite, i) => (
                  <SuiteCard key={suite.id} suite={suite} projectId={project.id} index={i} />
                ))}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
