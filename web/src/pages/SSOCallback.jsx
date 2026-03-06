import { AuthenticateWithRedirectCallback } from '@clerk/clerk-react'
import { Zap } from 'lucide-react'

export default function SSOCallback() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-6">
      <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-glow">
        <Zap size={22} className="text-white" strokeWidth={2.5} />
      </div>
      <div className="flex flex-col items-center gap-2">
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-2 w-2 rounded-full bg-indigo-500 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
        <p className="text-sm text-slate-400">Redirecting you in...</p>
      </div>
      <AuthenticateWithRedirectCallback />
    </div>
  )
}
