import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { requireAuth } from './src/middleware/auth.js'
import supabase from './src/lib/supabase.js'
import projectsRouter from './src/routes/projects.js'

const app = express()

app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json())

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }))

// Protected routes
app.get('/me', requireAuth, async (req, res) => {
  const { data } = await supabase
    .from('users')
    .select('*')
    .eq('clerk_id', req.clerkUserId)
    .single()
  res.json({ data })
})

app.use('/projects', requireAuth, projectsRouter)

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
