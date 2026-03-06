import { Router } from 'express'
import supabase from '../lib/supabase.js'

const router = Router()

// GET /projects — list all projects for the user's workspace
router.get('/', async (req, res) => {
  const { data: user, error: userError } = await supabase
    .from('users')
    .select('id, workspaces(id)')
    .eq('clerk_id', req.clerkUserId)
    .single()

  if (userError || !user) return res.status(404).json({ error: 'User not found' })

  const workspaceId = user.workspaces?.[0]?.id
  if (!workspaceId) return res.json({ data: [] })

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false })

  if (error) return res.status(500).json({ error: error.message })
  res.json({ data })
})

// POST /projects — create a new project
router.post('/', async (req, res) => {
  const { name, description } = req.body
  if (!name) return res.status(400).json({ error: 'name is required' })

  // Get or create user + workspace
  let { data: user } = await supabase
    .from('users')
    .select('id, workspaces(id)')
    .eq('clerk_id', req.clerkUserId)
    .single()

  if (!user) return res.status(404).json({ error: 'User not found' })

  let workspaceId = user.workspaces?.[0]?.id

  // Auto-create workspace if user has none
  if (!workspaceId) {
    const { data: ws, error: wsError } = await supabase
      .from('workspaces')
      .insert({ owner_user_id: user.id, name: 'My Workspace' })
      .select()
      .single()
    if (wsError) return res.status(500).json({ error: wsError.message })
    workspaceId = ws.id
  }

  const { data, error } = await supabase
    .from('projects')
    .insert({ workspace_id: workspaceId, name, description })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json({ data })
})

// GET /projects/:id
router.get('/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('projects')
    .select('*, api_targets(*), test_suites(*)')
    .eq('id', req.params.id)
    .single()

  if (error) return res.status(404).json({ error: 'Project not found' })
  res.json({ data })
})

export default router
