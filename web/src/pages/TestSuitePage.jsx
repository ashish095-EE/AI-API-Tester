import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play, Zap, Calendar, ChevronRight, CheckCircle2, XCircle,
  Clock, ToggleLeft, MoreHorizontal, Sparkles, Plus,
  Loader2, Check, ChevronDown, AlertCircle, Edit3, Trash2
} from 'lucide-react'
import { mockProjects, mockTestCases, mockGeneratedTests } from '../data/mockData'
import { Badge, Button, Card, Modal, Toggle, EmptyState, Spinner } from '../components/ui'

const categoryLabels = {
  happy_path: 'Happy Path',
  edge_case: 'Edge Case',
  boundary: 'Boundary',
  auth: 'Auth',
  security: 'Security',
  concurrency: 'Concurrency',
}

const methodBg = {
  GET: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  POST: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  PUT: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  PATCH: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  DELETE: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
}

// ─── AI Generate Modal ────────────────────────────────────────────────────────

function GenerateModal({ isOpen, onClose, onAccept }) {
  const [step, setStep] = useState('idle') // idle | analyzing | streaming | done
  const [visibleTests, setVisibleTests] = useState([])
  const [selected, setSelected] = useState([])

  const start = () => {
    setStep('analyzing')
    setVisibleTests([])
    setSelected([])

    setTimeout(() => {
      setStep('streaming')
      let i = 0
      const interval = setInterval(() => {
        if (i >= mockGeneratedTests.length) {
          clearInterval(interval)
          setStep('done')
          setSelected(mockGeneratedTests.map((_, idx) => idx))
          return
        }
        setVisibleTests((prev) => [...prev, mockGeneratedTests[i]])
        i++
      }, 280)
    }, 1800)
  }

  const handleClose = () => {
    setStep('idle')
    setVisibleTests([])
    setSelected([])
    onClose()
  }

  const toggleSelect = (i) => {
    setSelected((prev) => prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i])
  }

  const categoryColor = {
    happy_path: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    edge_case: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    boundary: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
    auth: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    security: 'bg-red-500/10 text-red-400 border-red-500/20',
    concurrency: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Generate Tests with AI"
      size="lg"
      footer={
        step === 'done' ? (
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">{selected.length} of {mockGeneratedTests.length} tests selected</span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={handleClose}>Cancel</Button>
              <Button variant="gradient" size="sm" icon={Check} onClick={() => { onAccept(selected); handleClose() }}>
                Add {selected.length} Tests
              </Button>
            </div>
          </div>
        ) : null
      }
    >
      {step === 'idle' && (
        <div className="text-center py-6">
          <div className="h-16 w-16 rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center mx-auto mb-5 shadow-glow">
            <Sparkles size={28} className="text-white" />
          </div>
          <h3 className="text-lg font-semibold text-slate-100 mb-2">AI Test Generation</h3>
          <p className="text-sm text-slate-400 max-w-sm mx-auto mb-6 leading-relaxed">
            AI will analyze your API endpoint schema and generate comprehensive test cases covering happy paths, edge cases, auth failures, and boundary values.
          </p>
          <div className="flex flex-wrap gap-2 justify-center mb-7">
            {['Happy path', 'Edge cases', 'Boundary values', 'Auth failures', 'Missing fields', 'Invalid types'].map((t) => (
              <span key={t} className="px-2.5 py-1 bg-slate-800/60 border border-slate-700/50 rounded-full text-xs text-slate-400">{t}</span>
            ))}
          </div>
          <Button variant="gradient" icon={Sparkles} onClick={start}>
            Start Generation
          </Button>
        </div>
      )}

      {step === 'analyzing' && (
        <div className="text-center py-10">
          <div className="relative h-14 w-14 mx-auto mb-5">
            <div className="h-14 w-14 rounded-full border-2 border-indigo-500/20 flex items-center justify-center">
              <Sparkles size={24} className="text-indigo-400 animate-pulse" />
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          </div>
          <p className="text-sm font-medium text-slate-200">Analyzing API schema…</p>
          <p className="text-xs text-slate-500 mt-1">Reading endpoint definitions and constraints</p>
        </div>
      )}

      {(step === 'streaming' || step === 'done') && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              {step === 'streaming' ? (
                <>
                  <div className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
                  <span className="text-xs text-slate-400">Generating test cases…</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <span className="text-xs text-emerald-400 font-medium">{mockGeneratedTests.length} tests generated</span>
                </>
              )}
            </div>
            {step === 'done' && (
              <button
                onClick={() => setSelected(selected.length === mockGeneratedTests.length ? [] : mockGeneratedTests.map((_, i) => i))}
                className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                {selected.length === mockGeneratedTests.length ? 'Deselect all' : 'Select all'}
              </button>
            )}
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            <AnimatePresence>
              {visibleTests.map((test, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  onClick={() => step === 'done' && toggleSelect(i)}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-150 ${
                    step === 'done' ? 'cursor-pointer' : ''
                  } ${
                    step === 'done' && selected.includes(i)
                      ? 'bg-indigo-500/5 border-indigo-500/20'
                      : 'bg-slate-800/40 border-slate-700/50 hover:border-slate-600/50'
                  }`}
                >
                  {step === 'done' && (
                    <div className={`h-4 w-4 rounded-md flex items-center justify-center flex-shrink-0 border transition-colors ${
                      selected.includes(i)
                        ? 'bg-indigo-600 border-indigo-500'
                        : 'border-slate-600 bg-slate-800'
                    }`}>
                      {selected.includes(i) && <Check size={10} className="text-white" strokeWidth={3} />}
                    </div>
                  )}
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${methodBg[test.method] || methodBg.POST} flex-shrink-0`}>
                    {test.method}
                  </span>
                  <span className="text-sm text-slate-200 flex-1 min-w-0 truncate">{test.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full border flex-shrink-0 ${categoryColor[test.category] || 'bg-slate-700/40 text-slate-400 border-slate-700/50'}`}>
                    {categoryLabels[test.category] || test.category}
                  </span>
                  <span className="text-xs text-slate-500 flex-shrink-0">{test.assertionsCount} checks</span>
                </motion.div>
              ))}
            </AnimatePresence>

            {step === 'streaming' && (
              <div className="flex items-center gap-2 p-3">
                <Loader2 size={14} className="text-indigo-400 animate-spin" />
                <span className="text-xs text-slate-500">Writing next test…</span>
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  )
}

// ─── Test Case Row ────────────────────────────────────────────────────────────

function TestCaseRow({ tc, index, isRunning, runStatus }) {
  const [enabled, setEnabled] = useState(tc.enabled)

  const statusToShow = isRunning ? 'running' : (runStatus || tc.lastStatus)

  return (
    <motion.tr
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.25 }}
      className="group border-b border-slate-800/50 last:border-0 hover:bg-slate-800/25 transition-colors"
    >
      <td className="py-3.5 pl-4 w-10">
        <Toggle enabled={enabled} onChange={setEnabled} />
      </td>
      <td className="py-3.5 px-3">
        <div className="flex items-center gap-2.5">
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border flex-shrink-0 ${methodBg[tc.method] || ''}`}>
            {tc.method}
          </span>
          <div>
            <p className={`text-sm font-medium ${enabled ? 'text-slate-200' : 'text-slate-500'}`}>
              {tc.name}
            </p>
            <p className="text-xs text-slate-600 font-mono mt-0.5">{tc.url}</p>
          </div>
        </div>
      </td>
      <td className="py-3.5 px-3">
        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
          tc.category === 'happy_path' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
          tc.category === 'edge_case' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
          tc.category === 'boundary' ? 'bg-violet-500/10 text-violet-400 border-violet-500/20' :
          tc.category === 'auth' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
          'bg-slate-700/40 text-slate-400 border-slate-700/50'
        }`}>
          {categoryLabels[tc.category] || tc.category}
        </span>
      </td>
      <td className="py-3.5 px-3 text-center text-xs text-slate-400">
        {tc.assertionsCount} checks
      </td>
      <td className="py-3.5 px-3">
        {isRunning && enabled ? (
          <div className="flex items-center gap-1.5">
            <Loader2 size={12} className="text-blue-400 animate-spin" />
            <span className="text-xs text-blue-400">Running</span>
          </div>
        ) : statusToShow === 'pass' ? (
          <div className="flex items-center gap-1.5">
            <CheckCircle2 size={13} className="text-emerald-400" />
            <span className="text-xs text-emerald-400">Passed</span>
            {tc.lastLatency && <span className="text-xs text-slate-600 ml-1">{tc.lastLatency}ms</span>}
          </div>
        ) : statusToShow === 'fail' ? (
          <div className="flex items-center gap-1.5">
            <XCircle size={13} className="text-rose-400" />
            <span className="text-xs text-rose-400">Failed</span>
            {tc.lastLatency && <span className="text-xs text-slate-600 ml-1">{tc.lastLatency}ms</span>}
          </div>
        ) : (
          <span className="text-xs text-slate-600">Not run</span>
        )}
      </td>
      <td className="py-3.5 pr-4 text-right">
        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button className="p-1.5 rounded-lg hover:bg-slate-700/60 text-slate-500 hover:text-slate-300 transition-colors">
            <Edit3 size={13} />
          </button>
          <button className="p-1.5 rounded-lg hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 transition-colors">
            <Trash2 size={13} />
          </button>
        </div>
      </td>
    </motion.tr>
  )
}

// ─── Run Progress Bar ─────────────────────────────────────────────────────────

function RunProgressBar({ progress, passed, failed, total }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 mb-6"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Loader2 size={14} className="text-indigo-400 animate-spin" />
          <span className="text-sm font-medium text-slate-200">Running test suite…</span>
        </div>
        <span className="text-xs text-slate-400">{Math.round(progress)}%</span>
      </div>
      <div className="h-2 bg-slate-800 rounded-full overflow-hidden mb-2">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
          style={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <div className="flex gap-4 text-xs">
        <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 size={11} /> {passed} passed</span>
        {failed > 0 && <span className="text-rose-400 flex items-center gap-1"><XCircle size={11} /> {failed} failed</span>}
        <span className="text-slate-500">{total - passed - failed} pending</span>
      </div>
    </motion.div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function TestSuitePage() {
  const { projectId, suiteId } = useParams()
  const navigate = useNavigate()

  const project = mockProjects.find((p) => p.id === projectId)
  const suite = project?.suites.find((s) => s.id === suiteId)
  const cases = mockTestCases[suiteId] || []

  const [showGenerateModal, setShowGenerateModal] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [runProgress, setRunProgress] = useState(0)
  const [runPassed, setRunPassed] = useState(0)
  const [runFailed, setRunFailed] = useState(0)

  const enabledCases = cases.filter((c) => c.enabled)

  const handleRun = () => {
    if (isRunning) return
    setIsRunning(true)
    setRunProgress(0)
    setRunPassed(0)
    setRunFailed(0)

    const total = enabledCases.length
    let done = 0
    const interval = setInterval(() => {
      done++
      const progress = (done / total) * 100
      setRunProgress(progress)
      // simulate results
      const failCases = ['tc9', 'tc14']
      const tc = enabledCases[done - 1]
      if (tc && failCases.includes(tc.id)) {
        setRunFailed((f) => f + 1)
      } else {
        setRunPassed((p) => p + 1)
      }

      if (done >= total) {
        clearInterval(interval)
        setTimeout(() => {
          setIsRunning(false)
          navigate(`/projects/${projectId}/suites/${suiteId}/runs/${suite.lastRunId || 'run-1'}`)
        }, 800)
      }
    }, 380)
  }

  if (!project || !suite) {
    return <div className="flex items-center justify-center h-screen"><p className="text-slate-400">Suite not found</p></div>
  }

  const timeAgo = (date) => {
    if (!date) return 'Never'
    const m = Math.floor((Date.now() - date) / 60000)
    if (m < 60) return `${m}m ago`
    const h = Math.floor(m / 60)
    return `${h}h ago`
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
      <div className="px-8 pt-8 pb-6 border-b border-slate-800/60">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-5">
          <button onClick={() => navigate('/dashboard')} className="hover:text-slate-300 transition-colors">Dashboard</button>
          <ChevronRight size={12} />
          <button onClick={() => navigate(`/projects/${projectId}`)} className="hover:text-slate-300 transition-colors">{project.name}</button>
          <ChevronRight size={12} />
          <span className="text-slate-300">{suite.name}</span>
        </div>

        {/* Suite header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-white mb-1">{suite.name}</h1>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1"><Clock size={11} /> Last run {timeAgo(suite.lastRunAt)}</span>
              <span>{cases.length} total · {enabledCases.length} enabled</span>
              <Badge variant={suite.lastRunStatus} dot>
                {suite.passRate}% passing
              </Badge>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" icon={Calendar}>Schedule</Button>
            <Button
              variant="secondary"
              size="sm"
              icon={Sparkles}
              onClick={() => setShowGenerateModal(true)}
            >
              Generate with AI
            </Button>
            <Button
              variant="gradient"
              size="md"
              icon={isRunning ? Loader2 : Play}
              onClick={handleRun}
              disabled={isRunning}
            >
              {isRunning ? 'Running…' : 'Run Suite'}
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-8 py-6">
        {/* Progress bar (when running) */}
        <AnimatePresence>
          {isRunning && (
            <RunProgressBar
              progress={runProgress}
              passed={runPassed}
              failed={runFailed}
              total={enabledCases.length}
            />
          )}
        </AnimatePresence>

        {/* Test cases table */}
        {cases.length === 0 ? (
          <EmptyState
            icon={Zap}
            title="No test cases yet"
            description="Use AI to generate a comprehensive test suite, or add test cases manually."
            action={
              <div className="flex gap-2">
                <Button variant="gradient" size="sm" icon={Sparkles} onClick={() => setShowGenerateModal(true)}>
                  Generate with AI
                </Button>
                <Button variant="secondary" size="sm" icon={Plus}>Add Manually</Button>
              </div>
            }
          />
        ) : (
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/60">
              <h2 className="text-sm font-semibold text-slate-300">Test Cases</h2>
              <div className="flex gap-2">
                <Button variant="ghost" size="xs" icon={Plus} onClick={() => {}}>Add test</Button>
                <Button variant="ghost" size="xs" icon={Sparkles} onClick={() => setShowGenerateModal(true)}>
                  Generate more
                </Button>
              </div>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800/60">
                  <th className="py-2.5 pl-4 text-left w-10" />
                  <th className="py-2.5 px-3 text-left text-xs font-medium text-slate-500">Test Name</th>
                  <th className="py-2.5 px-3 text-left text-xs font-medium text-slate-500">Category</th>
                  <th className="py-2.5 px-3 text-center text-xs font-medium text-slate-500">Assertions</th>
                  <th className="py-2.5 px-3 text-left text-xs font-medium text-slate-500">Last Run</th>
                  <th className="py-2.5 pr-4" />
                </tr>
              </thead>
              <tbody>
                {cases.map((tc, i) => (
                  <TestCaseRow
                    key={tc.id}
                    tc={tc}
                    index={i}
                    isRunning={isRunning && tc.enabled}
                    runStatus={null}
                  />
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {/* Past runs */}
        {suite.lastRunId && (
          <div className="mt-6">
            <h2 className="text-sm font-semibold text-slate-300 mb-3">Recent Runs</h2>
            <Card className="p-0 overflow-hidden">
              <button
                onClick={() => navigate(`/projects/${projectId}/suites/${suiteId}/runs/${suite.lastRunId}`)}
                className="w-full flex items-center gap-4 px-4 py-3.5 hover:bg-slate-800/40 transition-colors text-left group"
              >
                <div className={`h-2 w-2 rounded-full flex-shrink-0 ${suite.lastRunStatus === 'pass' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                <div className="flex-1">
                  <span className="text-sm text-slate-200">Run #{suite.lastRunId}</span>
                  <span className="text-xs text-slate-500 ml-3">{timeAgo(suite.lastRunAt)}</span>
                </div>
                <Badge variant={suite.lastRunStatus}>{suite.passRate}% passing</Badge>
                <ChevronRight size={14} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
              </button>
            </Card>
          </div>
        )}
      </div>

      {/* Generate modal */}
      <GenerateModal
        isOpen={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
        onAccept={(selected) => {
          console.log('Adding', selected.length, 'tests')
        }}
      />
    </motion.div>
  )
}
