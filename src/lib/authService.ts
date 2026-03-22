import { supabase, isSupabaseConfigured } from './supabase'
import type { User } from '@supabase/supabase-js'

export interface AuthResult {
  success: boolean
  error?: string
  user?: User | null
  hasWorkspace?: boolean
}

// Sign up with email/password
export async function signUp(email: string, password: string, name: string): Promise<AuthResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: 'Supabase not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env' }
  }

  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: { name: name.trim() || email.split('@')[0] },
    },
  })

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true, user: data.user, hasWorkspace: false }
}

// Sign in with email/password
export async function signIn(email: string, password: string): Promise<AuthResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: 'Supabase not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env' }
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  })

  if (error) {
    if (error.message.includes('Invalid login credentials')) {
      return { success: false, error: 'Invalid email or password. Please try again.' }
    }
    return { success: false, error: error.message }
  }

  // Check if user has a workspace
  const hasWorkspace = await checkUserHasWorkspace(data.user?.id)

  return { success: true, user: data.user, hasWorkspace }
}

// Sign out
export async function signOut(): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabase.auth.signOut()
  }
}

// Get current session
export async function getCurrentUser(): Promise<User | null> {
  if (!isSupabaseConfigured()) return null
  const { data } = await supabase.auth.getUser()
  return data.user
}

// Check if user has a workspace
export async function checkUserHasWorkspace(userId?: string): Promise<boolean> {
  if (!isSupabaseConfigured() || !userId) return false
  const { data } = await supabase
    .from('workspaces')
    .select('id')
    .eq('user_id', userId)
    .limit(1)
  return !!(data && data.length > 0)
}

// Get user's workspace
export async function getUserWorkspace(userId: string) {
  if (!isSupabaseConfigured()) return null
  const { data, error } = await supabase
    .from('workspaces')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (error || !data) return null
  return data
}

// Create workspace
export async function createWorkspace(userId: string, workspace: {
  coupleName1: string
  coupleName2: string
  weddingDate: string | null
  location: string
  venue: string
  guestCount: number
  totalBudget: number
  currency: string
  priorities: string[]
}) {
  if (!isSupabaseConfigured()) return null

  const { data, error } = await supabase
    .from('workspaces')
    .insert({
      user_id: userId,
      couple_name_1: workspace.coupleName1,
      couple_name_2: workspace.coupleName2,
      wedding_date: workspace.weddingDate,
      location: workspace.location,
      venue: workspace.venue,
      guest_count: workspace.guestCount,
      total_budget: workspace.totalBudget,
      currency: workspace.currency,
      priorities: workspace.priorities,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating workspace:', error)
    return null
  }
  return data
}

// Load all workspace data
export async function loadWorkspaceData(workspaceId: string) {
  if (!isSupabaseConfigured()) return null

  const [
    { data: budgetCategories },
    { data: payments },
    { data: vendors },
    { data: tasks },
    { data: guests },
    { data: timelineEvents },
    { data: approvals },
    { data: members },
    { data: messageThreads },
    { data: messages },
    { data: notifications },
  ] = await Promise.all([
    supabase.from('budget_categories').select('*').eq('workspace_id', workspaceId).order('sort_order'),
    supabase.from('payments').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false }),
    supabase.from('vendors').select('*').eq('workspace_id', workspaceId),
    supabase.from('tasks').select('*').eq('workspace_id', workspaceId).order('due_date'),
    supabase.from('guests').select('*').eq('workspace_id', workspaceId).order('first_name'),
    supabase.from('timeline_events').select('*').eq('workspace_id', workspaceId).order('event_date'),
    supabase.from('approvals').select('*').eq('workspace_id', workspaceId).order('requested_at', { ascending: false }),
    supabase.from('workspace_members').select('*').eq('workspace_id', workspaceId),
    supabase.from('message_threads').select('*').eq('workspace_id', workspaceId).order('last_message_time', { ascending: false }),
    supabase.from('messages').select('*').eq('workspace_id', workspaceId).order('created_at'),
    supabase.from('notifications').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false }),
  ])

  return {
    budgetCategories: budgetCategories || [],
    payments: payments || [],
    vendors: vendors || [],
    tasks: tasks || [],
    guests: guests || [],
    timelineEvents: timelineEvents || [],
    approvals: approvals || [],
    members: members || [],
    messageThreads: messageThreads || [],
    messages: messages || [],
    notifications: notifications || [],
  }
}

// Create default budget categories for a new workspace
export async function createDefaultBudgetCategories(workspaceId: string) {
  const defaults = [
    { name: 'Venue', icon: '🏛️', allocated: 0, color: '#C9956C', sort_order: 1 },
    { name: 'Catering', icon: '🍽️', allocated: 0, color: '#6B9E78', sort_order: 2 },
    { name: 'Photography', icon: '📸', allocated: 0, color: '#8B7355', sort_order: 3 },
    { name: 'Decoration', icon: '🌸', allocated: 0, color: '#E8D5C4', sort_order: 4 },
    { name: 'Music & DJ', icon: '🎵', allocated: 0, color: '#d09468', sort_order: 5 },
    { name: 'Attire', icon: '👗', allocated: 0, color: '#98c4a5', sort_order: 6 },
    { name: 'Invitations', icon: '💌', allocated: 0, color: '#dfb797', sort_order: 7 },
    { name: 'Honeymoon', icon: '✈️', allocated: 0, color: '#79b289', sort_order: 8 },
  ]

  await supabase
    .from('budget_categories')
    .insert(defaults.map((c) => ({ ...c, workspace_id: workspaceId })))
}
