import { createClerkClient, verifyToken } from '@clerk/backend'
import supabase from '../lib/supabase.js'

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY })

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing authorization header' })
    }

    const token = authHeader.replace('Bearer ', '')
    const { sub } = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY,
      authorizedParties: ['http://localhost:5173'],
    })

    req.clerkUserId = sub

    // Auto-create user in Supabase if first time
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('clerk_id', sub)
      .single()

    if (!existingUser) {
      const clerkUser = await clerk.users.getUser(sub)
      console.log('Creating user:', sub, clerkUser.emailAddresses[0]?.emailAddress)
      const { error: insertError } = await supabase.from('users').insert({
        clerk_id: sub,
        email: clerkUser.emailAddresses[0]?.emailAddress,
        name: `${clerkUser.firstName ?? ''} ${clerkUser.lastName ?? ''}`.trim(),
      })
      if (insertError) console.error('Insert error:', insertError)
    }

    next()
  } catch (err) {
    console.error('Auth error:', err.message)
    return res.status(401).json({ error: 'Invalid or expired token', detail: err.message })
  }
}
