import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CheckCircle2, XCircle, Clock, ChevronRight, ChevronDown,
  ArrowLeft, Zap, RefreshCw, Download, AlertTriangle,
  Code, GitCompare, Check, Play, Calendar
} from 'lucide-react'
import { mockRunResults, mockProjects } from '../data/mockData'
import { Badge, Button, Card } from '../components/ui'

// ─── Diff Viewer ──────────────────────────────────────────────────────────────

function DiffViewer({ diff }) {
  if (!diff || !diff.changes?.length) return null

  const changeType = {
    changed: { bg: 'bg-amber-500/8', border: 'border-l-2 border-amber-500/60', dot: 'bg-amber-400', label: 'Changed' },
    missing: { bg: 'bg-rose-500/8', border: 'border-l-2 border-rose-500/60', dot: 'bg-rose-400', label: 'Missing' },
    unexpected: { bg: 'bg-indigo-500/8', border: 'border-l-2 border-indigo-500/60', dot: 'bg-indigo-400', label: 'Unexpected' },
  }

  return (
    <div className="mt-4">
      <div className="flex items-center gap-2 mb-3">
        <GitCompare size={13} className="text-slate-400" />
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Regression Diff</span>
      </div>
      <div className="space-y-2">
        {diff.changes.map((change, i) => {
          const config = changeType[change.type] || changeType.changed
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08, duration: 0.25 }}
              className={`rounded-xl overflow-hidden ${config.bg} ${config.border}`}
            >
              <div className="px-4 py-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
                  <span className="text-xs font-semibold text-slate-300 font-mono">{change.path}</span>
                  <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-md ${config.bg} border border-white/5`} style={{ color: config.dot.replace('bg-', '#') === '#amber-400' ? '#fbbf24' : change.type === 'missing' ? '#fb7185' : '#818cf8' }}>
                    {config.label}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] text-slate-600 mb-1 uppercase tracking-wider">Expected</p>
                    <div className="bg-slate-900/60 rounded-lg px-3 py-2 font-mono text-xs">
                      <span className="text-emerald-400">
                        {change.expected === null ? 'null' : change.expected === undefined ? '—' : JSON.stringify(change.expected)}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-600 mb-1 uppercase tracking-wider">Actual</p>
                    <div className="bg-slate-900/60 rounded-lg px-3 py-2 font-mono text-xs">
                      <span className="text-rose-400">
                        {change.actual === null ? 'null' : change.actual === undefined ? '—' : JSON.stringify(change.actual)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Response Body Viewer ─────────────────────────────────────────────────────

function ResponseBody({ body }) {
  return (
    <div className="mt-4">
      <div className="flex items-center gap-2 mb-2">
        <Code size={13} className="text-slate-400" />
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Response Body</span>
      </div>
      <div className="bg-slate-950/60 border border-slate-800/60 rounded-xl p-4 font-mono text-xs text-slate-300 overflow-auto max-h-40">
        <pre className="whitespace-pre-wrap break-all">{JSON.stringify(body, null, 2)}</pre>
      </div>
    </div>
  )
}

// ─── Result Row ───────────────────────────────────────────────────────────────

function ResultRow({ item, index }) {
  const [expanded, setExpanded] = useState(item.status === 'fail')

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      className={`border-b border-slate-800/50 last:border-0 ${item.status === 'fail' ? 'bg-rose-500/3' : ''}`}
    >
      {/* Row header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-4 px-5 py-4 hover:bg-slate-800/20 transition-colors text-left"
      >
        {item.status === 'pass' ? (
          <CheckCircle2 size={15} className="text-emerald-400 flex-shrink-0" />
        ) : (
          <XCircle size={15} className="text-rose-400 flex-shrink-0" />
        )}

        <span className="flex-1 text-sm font-medium text-slate-200">{item.testName}</span>

        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className={`font-mono font-semibold ${
            item.httpStatus >= 200 && item.httpStatus < 300 ? 'text-emerald-400' :
            item.httpStatus >= 400 ? 'text-rose-400' : 'text-slate-300'
          }`}>
            {item.httpStatus}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={11} /> {item.latencyMs}ms
          </span>
          {item.diff && (
            <Badge variant="warning" dot>Regression</Badge>
          )}
        </div>

        <ChevronDown
          size={14}
          className={`text-slate-500 transition-transform duration-200 flex-shrink-0 ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-0">
              <div className="pl-[23px]">
                {item.diff && <DiffViewer diff={item.diff} />}
                <ResponseBody body={item.responseBody} />

                {item.status === 'fail' && (
                  <div className="flex gap-2 mt-5 pt-4 border-t border-slate-800/60">
                    <Button variant="success" size="sm" icon={Check}>
                      Accept as new baseline
                    </Button>
                    <Button variant="danger" size="sm" icon={AlertTriangle}>
                      Mark as regression
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── Summary Ring ─────────────────────────────────────────────────────────────

function SummaryRing({ passed, failed, total }) {
  const passRate = total > 0 ? Math.round((passed / total) * 100) : 0
  const radius = 30
  const circumference = 2 * Math.PI * radius
  const passOffset = circumference - (passed / total) * circumference
  const failOffset = circumference - (failed / total) * circumference

  return (
    <div className="relative" style={{ width: 80, height: 80 }}>
      <svg width="80" height="80" className="-rotate-90">
        <circle cx="40" cy="40" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
        {passed > 0 && (
          <circle
            cx="40" cy="40" r={radius}
            fill="none" stroke="#34d399" strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={passOffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease-out' }}
          />
        )}
        {failed > 0 && (
          <circle
            cx="40" cy="40" r={radius}
            fill="none" stroke="#fb7185" strokeWidth="6"
            strokeDasharray={`${(failed / total) * circumference} ${circumference}`}
            strokeDashoffset={-((passed / total) * circumference)}
            style={{ transition: 'all 1s ease-out' }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-sm font-bold ${passRate === 100 ? 'text-emerald-400' : failed > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
          {passRate}%
        </span>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function RunResultsPage() {
  const { projectId, suiteId, runId } = useParams()
  const navigate = useNavigate()

  const run = mockRunResults[runId]
  const project = mockProjects.find((p) => p.id === projectId)

  if (!run || !project) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-slate-400">Run not found</p>
      </div>
    )
  }

  const duration = `${(run.duration / 1000).toFixed(1)}s`
  const timeStr = run.startedAt.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  const suite = project.suites.find((s) => s.id === suiteId)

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
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-5">
          <button onClick={() => navigate('/dashboard')} className="hover:text-slate-300 transition-colors">Dashboard</button>
          <ChevronRight size={12} />
          <button onClick={() => navigate(`/projects/${projectId}`)} className="hover:text-slate-300 transition-colors">{project.name}</button>
          <ChevronRight size={12} />
          <button onClick={() => navigate(`/projects/${projectId}/suites/${suiteId}`)} className="hover:text-slate-300 transition-colors">{run.suiteName}</button>
          <ChevronRight size={12} />
          <span className="text-slate-300">Run Results</span>
        </div>

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-xl font-bold text-white">Run Results</h1>
              <Badge variant={run.failed === 0 ? 'pass' : 'fail'} dot>
                {run.failed === 0 ? 'All passed' : `${run.failed} failed`}
              </Badge>
              <Badge variant="neutral">
                {run.trigger === 'manual' ? 'Manual' : run.trigger === 'scheduled' ? 'Scheduled' : 'Webhook'}
              </Badge>
            </div>
            <p className="text-sm text-slate-400">{run.suiteName} · {timeStr} · {duration}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" icon={Download}>Export</Button>
            <Button variant="gradient" size="sm" icon={Play} onClick={() => navigate(`/projects/${projectId}/suites/${suiteId}`)}>
              Re-run Suite
            </Button>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="px-8 py-6">
        <div className="flex gap-5 mb-7">
          {/* Ring + summary */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className={`flex items-center gap-6 flex-1 rounded-2xl border p-6 ${
              run.failed > 0
                ? 'bg-rose-500/5 border-rose-500/15'
                : 'bg-emerald-500/5 border-emerald-500/15'
            }`}
          >
            <SummaryRing passed={run.passed} failed={run.failed} total={run.total} />
            <div>
              <p className="text-3xl font-bold text-white mb-1">
                {run.passed}/{run.total}
                <span className="text-base font-normal text-slate-500 ml-2">tests passed</span>
              </p>
              <div className="flex gap-5 text-sm mt-2">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 size={14} /> {run.passed} passed
                </span>
                {run.failed > 0 && (
                  <span className="flex items-center gap-1.5 text-rose-400">
                    <XCircle size={14} /> {run.failed} failed
                  </span>
                )}
                {run.errored > 0 && (
                  <span className="flex items-center gap-1.5 text-amber-400">
                    <AlertTriangle size={14} /> {run.errored} errored
                  </span>
                )}
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="flex flex-col gap-3 w-56 flex-shrink-0">
            {[
              { label: 'Total Duration', value: duration, icon: Clock },
              { label: 'Trigger', value: run.trigger === 'manual' ? 'Manual run' : 'Scheduled', icon: Calendar },
              { label: 'Avg Latency', value: `${Math.round(run.items.reduce((a, i) => a + i.latencyMs, 0) / run.items.length)}ms`, icon: Zap },
            ].map(({ label, value, icon: Icon }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.07, duration: 0.3 }}
                className="flex items-center gap-3 bg-slate-900/60 border border-slate-800/60 rounded-xl px-4 py-3"
              >
                <Icon size={14} className="text-slate-500 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="text-sm font-medium text-slate-200">{value}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-300">Test Results</h2>
          {run.failed > 0 && (
            <div className="flex items-center gap-2">
              <button className="text-xs text-slate-500 hover:text-slate-300 transition-colors">Show only failures</button>
            </div>
          )}
        </div>

        <Card className="overflow-hidden">
          {/* Failed first */}
          {[
            ...run.items.filter((i) => i.status === 'fail'),
            ...run.items.filter((i) => i.status === 'pass'),
          ].map((item, i) => (
            <ResultRow key={item.id} item={item} index={i} />
          ))}
        </Card>

        {/* Accept all / report all */}
        {run.failed > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.3 }}
            className="mt-5 flex items-center gap-3 p-4 bg-rose-500/5 border border-rose-500/15 rounded-2xl"
          >
            <AlertTriangle size={15} className="text-rose-400 flex-shrink-0" />
            <p className="text-sm text-slate-300 flex-1">
              <span className="font-semibold text-rose-400">{run.failed} regression{run.failed > 1 ? 's' : ''} detected</span>
              {' '}— review and accept changes to update baselines, or mark as regressions to track.
            </p>
            <div className="flex gap-2">
              <Button variant="success" size="sm">Accept all changes</Button>
              <Button variant="danger" size="sm">Report all regressions</Button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
