import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Mail, Lock, ArrowRight, Activity, Shield, User, KeyRound } from 'lucide-react'
import { useSignIn, useSignUp } from '@clerk/clerk-react'
import { Button, Input, Divider } from '../components/ui'

const GithubIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
)

const features = [
  { icon: Zap, label: 'AI-generated test suites in seconds' },
  { icon: Activity, label: 'Automated regression detection' },
  { icon: Shield, label: 'Baseline comparison & diff viewer' },
]

export default function AuthPage() {
  const [mode, setMode] = useState('signin') // 'signin' | 'signup' | 'verify'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { signIn, setActive: setSignInActive, isLoaded: signInLoaded } = useSignIn()
  const { signUp, setActive: setSignUpActive, isLoaded: signUpLoaded } = useSignUp()
  const navigate = useNavigate()

  const switchMode = (next) => {
    setError('')
    setMode(next)
  }

  // ── Sign In ──────────────────────────────────────────────
  const handleSignIn = async (e) => {
    e.preventDefault()
    if (!signInLoaded) return
    setLoading(true)
    setError('')
    try {
      const result = await signIn.create({ identifier: email, password })
      if (result.status === 'complete') {
        await setSignInActive({ session: result.createdSessionId })
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.errors?.[0]?.longMessage || err.errors?.[0]?.message || 'Sign in failed')
    } finally {
      setLoading(false)
    }
  }

  // ── Sign Up ──────────────────────────────────────────────
  const handleSignUp = async (e) => {
    e.preventDefault()
    if (!signUpLoaded) return
    setLoading(true)
    setError('')
    try {
      await signUp.create({ emailAddress: email, password, firstName: name.split(' ')[0], lastName: name.split(' ').slice(1).join(' ') || undefined })
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' })
      setMode('verify')
    } catch (err) {
      setError(err.errors?.[0]?.longMessage || err.errors?.[0]?.message || 'Sign up failed')
    } finally {
      setLoading(false)
    }
  }

  // ── Verify email code ────────────────────────────────────
  const handleVerify = async (e) => {
    e.preventDefault()
    if (!signUpLoaded) return
    setLoading(true)
    setError('')
    try {
      const result = await signUp.attemptEmailAddressVerification({ code })
      if (result.status === 'complete') {
        await setSignUpActive({ session: result.createdSessionId })
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.errors?.[0]?.longMessage || err.errors?.[0]?.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  // ── OAuth ────────────────────────────────────────────────
  const handleOAuth = async (strategy) => {
    if (!signInLoaded) return
    await signIn.authenticateWithRedirect({
      strategy,
      redirectUrl: '/sso-callback',
      redirectUrlComplete: '/dashboard',
    })
  }

  return (
    <div className="relative min-h-screen bg-slate-950 flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] h-[600px] w-[600px] rounded-full bg-indigo-600/20 filter blur-[120px] animate-blob" />
        <div className="absolute bottom-[-20%] right-[-10%] h-[500px] w-[500px] rounded-full bg-violet-600/15 filter blur-[100px] animate-blob-delay" />
        <div className="absolute top-[40%] left-[40%] h-[400px] w-[400px] rounded-full bg-blue-600/10 filter blur-[100px] animate-blob-delay2" />
        <div className="absolute inset-0 bg-grid opacity-30" />
      </div>

      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 flex gap-16 items-center justify-center">
        {/* Left — Branding */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="hidden lg:flex flex-col max-w-sm"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-glow">
              <Zap size={20} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold text-white">
              RegTest<span className="gradient-text"> AI</span>
            </span>
          </div>

          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Catch regressions
            <span className="block gradient-text">before they ship.</span>
          </h1>
          <p className="text-slate-400 text-base leading-relaxed mb-10">
            AI-generated test suites, continuous regression detection, and baseline comparison — all in one platform.
          </p>

          <div className="space-y-4">
            {features.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                  <Icon size={14} className="text-indigo-400" />
                </div>
                <span className="text-sm text-slate-300">{label}</span>
              </div>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-slate-800/60">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {['AK', 'SR', 'PM'].map((initials, i) => (
                  <div
                    key={initials}
                    className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 border-2 border-slate-950 flex items-center justify-center"
                    style={{ zIndex: 3 - i }}
                  >
                    <span className="text-[10px] font-bold text-white">{initials}</span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-slate-400">
                <span className="text-slate-200 font-medium">500+</span> engineers rely on RegTest AI
              </p>
            </div>
          </div>
        </motion.div>

        {/* Right — Auth card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut', delay: 0.1 }}
          className="w-full max-w-sm"
        >
          <div className="glass border border-white/8 rounded-3xl p-8 shadow-2xl">
            {/* Mobile logo */}
            <div className="flex items-center gap-2 mb-6 lg:hidden">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                <Zap size={16} className="text-white" strokeWidth={2.5} />
              </div>
              <span className="text-base font-bold text-white">RegTest AI</span>
            </div>

            <AnimatePresence mode="wait">

              {/* ── Verify ── */}
              {mode === 'verify' && (
                <motion.div key="verify" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 mb-5">
                    <KeyRound size={20} className="text-indigo-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-1">Check your email</h2>
                  <p className="text-sm text-slate-400 mb-7">
                    We sent a 6-digit code to <span className="text-slate-200">{email}</span>
                  </p>
                  <form onSubmit={handleVerify} className="space-y-4">
                    <Input
                      label="Verification code"
                      type="text"
                      icon={KeyRound}
                      placeholder="Enter 6-digit code"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      required
                    />
                    {error && (
                      <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">{error}</p>
                    )}
                    <Button type="submit" variant="gradient" size="lg" fullWidth loading={loading} iconRight={ArrowRight}>
                      Verify & continue
                    </Button>
                  </form>
                  <p className="mt-5 text-center text-sm text-slate-500">
                    Wrong email?{' '}
                    <button onClick={() => switchMode('signup')} className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                      Go back
                    </button>
                  </p>
                </motion.div>
              )}

              {/* ── Sign In ── */}
              {mode === 'signin' && (
                <motion.div key="signin" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
                  <p className="text-sm text-slate-400 mb-7">Sign in to your workspace</p>

                  <form onSubmit={handleSignIn} className="space-y-4">
                    <Input label="Email" type="email" icon={Mail} placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    <Input label="Password" type="password" icon={Lock} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    {error && (
                      <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">{error}</p>
                    )}
                    <div className="flex justify-end">
                      <button type="button" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">Forgot password?</button>
                    </div>
                    <Button type="submit" variant="gradient" size="lg" fullWidth loading={loading} iconRight={ArrowRight}>
                      Continue
                    </Button>
                  </form>

                  <div className="my-6"><Divider label="or continue with" /></div>

                  <div className="space-y-3">
                    <Button variant="outline" size="md" fullWidth icon={GithubIcon} onClick={() => handleOAuth('oauth_github')}>
                      Continue with GitHub
                    </Button>
                    <Button variant="outline" size="md" fullWidth
                      icon={() => (
                        <svg width="16" height="16" viewBox="0 0 24 24">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                        </svg>
                      )}
                      onClick={() => handleOAuth('oauth_google')}
                    >
                      Continue with Google
                    </Button>
                  </div>

                  <p className="mt-6 text-center text-sm text-slate-500">
                    New here?{' '}
                    <button onClick={() => switchMode('signup')} className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                      Create an account →
                    </button>
                  </p>
                </motion.div>
              )}

              {/* ── Sign Up ── */}
              {mode === 'signup' && (
                <motion.div key="signup" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <h2 className="text-2xl font-bold text-white mb-1">Create account</h2>
                  <p className="text-sm text-slate-400 mb-7">Start catching regressions today</p>

                  <form onSubmit={handleSignUp} className="space-y-4">
                    <Input label="Full name" type="text" icon={User} placeholder="Jane Smith" value={name} onChange={(e) => setName(e.target.value)} required />
                    <Input label="Email" type="email" icon={Mail} placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    <Input label="Password" type="password" icon={Lock} placeholder="Min. 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    {error && (
                      <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">{error}</p>
                    )}
                    <Button type="submit" variant="gradient" size="lg" fullWidth loading={loading} iconRight={ArrowRight}>
                      Create account
                    </Button>
                  </form>

                  <div className="my-6"><Divider label="or continue with" /></div>

                  <div className="space-y-3">
                    <Button variant="outline" size="md" fullWidth icon={GithubIcon} onClick={() => handleOAuth('oauth_github')}>
                      Continue with GitHub
                    </Button>
                    <Button variant="outline" size="md" fullWidth
                      icon={() => (
                        <svg width="16" height="16" viewBox="0 0 24 24">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                        </svg>
                      )}
                      onClick={() => handleOAuth('oauth_google')}
                    >
                      Continue with Google
                    </Button>
                  </div>

                  <p className="mt-6 text-center text-sm text-slate-500">
                    Already have an account?{' '}
                    <button onClick={() => switchMode('signin')} className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                      Sign in →
                    </button>
                  </p>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
