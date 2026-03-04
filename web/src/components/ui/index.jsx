import { motion, AnimatePresence } from 'framer-motion'
import { X, Check, AlertCircle, Info } from 'lucide-react'

// ─── Button ──────────────────────────────────────────────────────────────────

const btnVariants = {
  primary: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-900/50 border border-indigo-500/30',
  gradient: 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-900/40 border border-indigo-500/20',
  secondary: 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80',
  ghost: 'hover:bg-slate-800/70 text-slate-400 hover:text-slate-200 border border-transparent',
  danger: 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20',
  success: 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20',
  outline: 'bg-transparent hover:bg-slate-800/60 text-slate-300 border border-slate-700 hover:border-slate-600',
}

const btnSizes = {
  xs: 'px-2.5 py-1.5 text-xs rounded-lg gap-1.5',
  sm: 'px-3 py-2 text-sm rounded-xl gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-5 py-3 text-base rounded-xl gap-2',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  disabled = false,
  loading = false,
  className = '',
  onClick,
  type = 'button',
  fullWidth = false,
}) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={{ scale: disabled ? 1 : 1.015 }}
      whileTap={{ scale: disabled ? 1 : 0.975 }}
      transition={{ duration: 0.15 }}
      className={`
        inline-flex items-center justify-center font-medium
        transition-all duration-200 cursor-pointer select-none
        disabled:opacity-40 disabled:cursor-not-allowed
        ${btnVariants[variant]}
        ${btnSizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4 mr-1 flex-shrink-0" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : Icon ? (
        <Icon size={size === 'xs' ? 12 : size === 'sm' ? 14 : 16} className="flex-shrink-0" />
      ) : null}
      {children}
      {IconRight && !loading && (
        <IconRight size={size === 'xs' ? 12 : size === 'sm' ? 14 : 16} className="flex-shrink-0" />
      )}
    </motion.button>
  )
}

// ─── Badge ────────────────────────────────────────────────────────────────────

const badgeVariants = {
  pass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  fail: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  error: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  info: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  running: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  queued: 'bg-slate-600/30 text-slate-400 border-slate-600/30',
  neutral: 'bg-slate-700/40 text-slate-400 border-slate-700/50',
  success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  GET: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  POST: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  PUT: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  PATCH: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  DELETE: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  happy_path: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  edge_case: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  boundary: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  auth: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  security: 'bg-red-500/10 text-red-400 border-red-500/20',
  concurrency: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
}

export function Badge({ children, variant = 'neutral', dot = false, className = '' }) {
  const isRunning = variant === 'running'
  return (
    <span className={`
      inline-flex items-center gap-1.5 px-2 py-0.5
      text-xs font-medium rounded-full border
      ${badgeVariants[variant] || badgeVariants.neutral}
      ${className}
    `}>
      {dot && (
        <span className={`relative flex h-1.5 w-1.5 flex-shrink-0`}>
          {isRunning && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
          )}
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
            variant === 'pass' || variant === 'success' ? 'bg-emerald-400' :
            variant === 'fail' || variant === 'error' ? 'bg-rose-400' :
            variant === 'running' ? 'bg-blue-400' :
            variant === 'warning' ? 'bg-amber-400' : 'bg-slate-400'
          }`} />
        </span>
      )}
      {children}
    </span>
  )
}

// ─── Card ─────────────────────────────────────────────────────────────────────

export function Card({ children, className = '', hover = false, glow = false, onClick, ...props }) {
  const Comp = onClick ? motion.div : 'div'
  const motionProps = onClick ? {
    whileHover: { y: -2, scale: 1.005 },
    whileTap: { scale: 0.995 },
    transition: { duration: 0.2 },
  } : {}

  return (
    <Comp
      onClick={onClick}
      {...motionProps}
      {...props}
      className={`
        bg-slate-900/60 border border-slate-800/80 rounded-2xl
        transition-all duration-200
        ${hover ? 'hover:border-slate-700/80 hover:bg-slate-900/80 hover:shadow-card cursor-pointer' : ''}
        ${glow ? 'hover:shadow-glow hover:border-indigo-500/20' : ''}
        ${className}
      `}
    >
      {children}
    </Comp>
  )
}

// ─── Input ────────────────────────────────────────────────────────────────────

export function Input({ label, error, icon: Icon, className = '', containerClassName = '', ...props }) {
  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label className="text-sm font-medium text-slate-300">{label}</label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
            <Icon size={16} />
          </div>
        )}
        <input
          className={`
            w-full bg-slate-800/60 border border-slate-700/80 rounded-xl
            px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500
            focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/20
            transition-all duration-200
            ${Icon ? 'pl-9' : ''}
            ${error ? 'border-rose-500/60 focus:border-rose-500/60 focus:ring-rose-500/20' : ''}
            ${className}
          `}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs text-rose-400 flex items-center gap-1">
          <AlertCircle size={12} /> {error}
        </p>
      )}
    </div>
  )
}

// ─── Modal ───────────────────────────────────────────────────────────────────

export function Modal({ isOpen, onClose, title, children, size = 'md', footer }) {
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', damping: 28, stiffness: 350 }}
              className={`bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full ${sizes[size]} max-h-[85vh] flex flex-col`}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 flex-shrink-0">
                <h2 className="text-base font-semibold text-slate-100">{title}</h2>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="overflow-y-auto flex-1 px-6 py-5">{children}</div>
              {footer && (
                <div className="px-6 py-4 border-t border-slate-800 flex-shrink-0">{footer}</div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}

// ─── Spinner ─────────────────────────────────────────────────────────────────

export function Spinner({ size = 'md', className = '' }) {
  const s = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-8 w-8' }
  return (
    <svg className={`animate-spin text-indigo-400 ${s[size]} ${className}`} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

// ─── StatusDot ───────────────────────────────────────────────────────────────

export function StatusDot({ status }) {
  const config = {
    pass: 'bg-emerald-400',
    fail: 'bg-rose-400',
    running: 'bg-blue-400 animate-pulse',
    queued: 'bg-slate-500',
    error: 'bg-rose-400',
    done: 'bg-emerald-400',
  }
  return (
    <span className={`inline-block h-2 w-2 rounded-full flex-shrink-0 ${config[status] || 'bg-slate-500'}`} />
  )
}

// ─── Toggle ──────────────────────────────────────────────────────────────────

export function Toggle({ enabled, onChange }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
        enabled ? 'bg-indigo-600' : 'bg-slate-700'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ease-in-out ${
          enabled ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  )
}

// ─── Empty State ─────────────────────────────────────────────────────────────

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="h-14 w-14 rounded-2xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center mb-4">
        <Icon size={24} className="text-slate-500" />
      </div>
      <p className="text-slate-300 font-medium mb-1">{title}</p>
      <p className="text-sm text-slate-500 max-w-xs mb-5">{description}</p>
      {action}
    </div>
  )
}

// ─── Divider ─────────────────────────────────────────────────────────────────

export function Divider({ label }) {
  return (
    <div className="relative flex items-center gap-3">
      <div className="flex-1 h-px bg-slate-800" />
      {label && <span className="text-xs text-slate-500 whitespace-nowrap">{label}</span>}
      <div className="flex-1 h-px bg-slate-800" />
    </div>
  )
}

// ─── Tooltip ─────────────────────────────────────────────────────────────────

export function Tooltip({ content, children }) {
  return (
    <div className="relative group inline-flex">
      {children}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-300 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50">
        {content}
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800" />
      </div>
    </div>
  )
}
