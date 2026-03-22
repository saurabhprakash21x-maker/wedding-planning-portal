import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { buildDemoWorkspace1, buildDemoWorkspace2, buildDemoWorkspace3 } from './demoData'

export type UserRole = 'couple' | 'planner' | 'vendor' | 'family'

export interface WorkspaceMember {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
  status: 'active' | 'invited' | 'pending'
}

export type WeddingType = 'north_indian' | 'south_indian' | 'bengali' | 'marathi' | 'gujarati' | 'punjabi' | 'muslim' | 'sikh' | 'christian' | 'other'

export interface WeddingWorkspace {
  id: string
  coupleName1: string
  coupleName2: string
  weddingDate: string | null
  location: string
  venue: string
  guestCount: number
  totalBudget: number
  currency: string
  priorities: string[]
  weddingType?: WeddingType
  createdAt: string
}

export interface WeddingEvent {
  id: string
  name: string
  icon: string
  date: string | null
  time?: string
  endTime?: string
  venue: string
  description: string
  guestIds: string[]
  vendorIds: string[]
  dressCode?: string
  budget: number
  spent: number
  status: 'planning' | 'confirmed' | 'completed'
  order: number
}

export interface ShagunGift {
  id: string
  guestName: string
  guestId?: string
  type: 'cash' | 'gift' | 'gold' | 'other'
  amount?: number
  description: string
  eventId?: string
  side: 'bride' | 'groom' | 'both'
  direction: 'received' | 'given'
  date: string
  notes?: string
}

export interface BudgetCategory {
  id: string
  name: string
  icon: string
  allocated: number
  spent: number
  color: string
}

export interface Payment {
  id: string
  vendorName: string
  categoryId: string
  amount: number
  dueDate: string
  paidDate?: string
  status: 'paid' | 'pending' | 'overdue'
  notes?: string
}

export interface Vendor {
  id: string
  name: string
  category: string
  description: string
  priceRange: string
  minPrice: number
  maxPrice: number
  rating: number
  reviewCount: number
  location: string
  tags: string[]
  image: string
  contact: string
  website?: string
  isShortlisted: boolean
  isOnboarded: boolean
  status?: 'contacted' | 'negotiating' | 'booked' | 'confirmed'
}

export interface Task {
  id: string
  title: string
  description: string
  category: string
  status: 'todo' | 'in_progress' | 'done'
  priority: 'low' | 'medium' | 'high'
  dueDate: string
  assignedTo?: string
  completedAt?: string
  eventId?: string
}

export interface Guest {
  id: string
  firstName: string
  lastName: string
  email?: string
  phone?: string
  rsvpStatus: 'invited' | 'confirmed' | 'declined' | 'maybe'
  side: 'bride' | 'groom' | 'both'
  mealPreference?: string
  dietaryRestrictions?: string
  tableNumber?: number
  plusOne: boolean
  plusOneName?: string
  notes?: string
}

export interface Message {
  id: string
  threadId: string
  senderId: string
  senderName: string
  senderRole: UserRole
  content: string
  timestamp: string
  isRead: boolean
}

export interface MessageThread {
  id: string
  title: string
  participants: string[]
  lastMessage?: string
  lastMessageTime?: string
  unreadCount: number
}

export interface TimelineEvent {
  id: string
  title: string
  description: string
  date: string
  time?: string
  category: 'milestone' | 'ceremony' | 'reception' | 'vendor' | 'task'
  status: 'upcoming' | 'in_progress' | 'completed'
}

export interface Approval {
  id: string
  title: string
  description: string
  requestedBy: string
  requestedAt: string
  category: string
  status: 'pending' | 'approved' | 'rejected'
  attachments?: string[]
  comments?: string
  decidedAt?: string
}

export interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'reminder'
  timestamp: string
  isRead: boolean
  link?: string
}

export interface RegisteredUser {
  id: string
  name: string
  email: string
  passwordHash: string
  role: UserRole
  createdAt: string
}

// ============================================================
// MULTI-WORKSPACE: Each workspace is self-contained
// ============================================================

export interface WorkspaceData {
  workspace: WeddingWorkspace
  members: WorkspaceMember[]
  budgetCategories: BudgetCategory[]
  payments: Payment[]
  vendors: Vendor[]
  tasks: Task[]
  guests: Guest[]
  messageThreads: MessageThread[]
  messages: Message[]
  timelineEvents: TimelineEvent[]
  approvals: Approval[]
  notifications: Notification[]
  weddingEvents: WeddingEvent[]
  shagunGifts: ShagunGift[]
}

export function simpleHash(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash
  }
  return hash.toString(36)
}

function emptyWorkspaceData(ws: WeddingWorkspace): WorkspaceData {
  return {
    workspace: ws,
    members: [],
    budgetCategories: [],
    payments: [],
    vendors: [],
    tasks: [],
    guests: [],
    messageThreads: [],
    messages: [],
    timelineEvents: [],
    approvals: [],
    notifications: [],
    weddingEvents: [],
    shagunGifts: [],
  }
}

// ============================================================
// STORE INTERFACE
// ============================================================

interface WeddingStore {
  // Auth
  currentUser: WorkspaceMember | null
  isAuthenticated: boolean
  onboardingComplete: boolean
  userRegistry: RegisteredUser[]

  // Multi-workspace
  workspaces: Record<string, WorkspaceData>
  activeWorkspaceId: string | null

  // Computed accessors (read from active workspace)
  getActiveWorkspace: () => WorkspaceData | null

  // Auth actions
  registerUser: (name: string, email: string, password: string) => { success: boolean; error?: string }
  loginUser: (email: string, password: string) => { success: boolean; error?: string; hasWorkspace?: boolean }
  setCurrentUser: (user: WorkspaceMember) => void
  logout: () => void

  // Workspace actions
  switchWorkspace: (id: string) => void
  createWorkspace: (ws: WeddingWorkspace) => string
  setWorkspace: (workspace: WeddingWorkspace) => void
  completeOnboarding: () => void
  addMember: (member: WorkspaceMember) => void

  // Budget
  setBudgetCategories: (categories: BudgetCategory[]) => void
  updateBudgetCategory: (id: string, updates: Partial<BudgetCategory>) => void
  addPayment: (payment: Payment) => void
  updatePayment: (id: string, updates: Partial<Payment>) => void

  // Vendors
  toggleVendorShortlist: (id: string) => void
  onboardVendor: (id: string) => void
  addVendor: (vendor: Vendor) => void

  // Tasks
  addTask: (task: Task) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void

  // Guests
  addGuest: (guest: Guest) => void
  updateGuest: (id: string, updates: Partial<Guest>) => void
  deleteGuest: (id: string) => void

  // Messages
  addMessage: (message: Message) => void

  // Approvals
  addApproval: (approval: Approval) => void
  updateApproval: (id: string, updates: Partial<Approval>) => void

  // Notifications
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void

  // Events
  addWeddingEvent: (event: WeddingEvent) => void
  updateWeddingEvent: (id: string, updates: Partial<WeddingEvent>) => void
  deleteWeddingEvent: (id: string) => void
  setWeddingEvents: (events: WeddingEvent[]) => void

  // Shagun
  addShagunGift: (gift: ShagunGift) => void
  updateShagunGift: (id: string, updates: Partial<ShagunGift>) => void
  deleteShagunGift: (id: string) => void

  // Demo
  initializeDemoData: () => void
  initializePlannerDemo: () => void
}

// ============================================================
// HELPER: update active workspace data
// ============================================================

type WSUpdater = (ws: WorkspaceData) => Partial<WorkspaceData>

function updateActive(
  state: { workspaces: Record<string, WorkspaceData>; activeWorkspaceId: string | null },
  updater: WSUpdater
): { workspaces: Record<string, WorkspaceData> } {
  const id = state.activeWorkspaceId
  if (!id || !state.workspaces[id]) return { workspaces: state.workspaces }
  const ws = state.workspaces[id]
  const updates = updater(ws)
  return {
    workspaces: {
      ...state.workspaces,
      [id]: { ...ws, ...updates },
    },
  }
}

// ============================================================
// STORE IMPLEMENTATION
// ============================================================

export const useWeddingStore = create<WeddingStore>()(
  persist(
    (set, get) => ({
      currentUser: null,
      isAuthenticated: false,
      onboardingComplete: false,
      userRegistry: [] as RegisteredUser[],
      workspaces: {} as Record<string, WorkspaceData>,
      activeWorkspaceId: null,

      getActiveWorkspace: () => {
        const s = get()
        if (!s.activeWorkspaceId) return null
        return s.workspaces[s.activeWorkspaceId] || null
      },

      // ---- AUTH ----
      registerUser: (name, email, password) => {
        const state = get()
        const emailLower = email.toLowerCase().trim()
        if (state.userRegistry.some((u) => u.email.toLowerCase() === emailLower)) {
          return { success: false, error: 'An account with this email already exists.' }
        }
        const newUser: RegisteredUser = {
          id: 'user-' + Date.now(),
          name: name.trim() || email.split('@')[0],
          email: emailLower,
          passwordHash: simpleHash(password),
          role: 'couple',
          createdAt: new Date().toISOString(),
        }
        set((s) => ({ userRegistry: [...s.userRegistry, newUser] }))
        set({
          currentUser: { id: newUser.id, name: newUser.name, email: newUser.email, role: 'couple', status: 'active' },
          isAuthenticated: true,
          onboardingComplete: false,
        })
        return { success: true }
      },

      loginUser: (email, password) => {
        const state = get()
        const emailLower = email.toLowerCase().trim()
        const user = state.userRegistry.find((u) => u.email.toLowerCase() === emailLower)
        if (!user) return { success: false, error: 'No account found. Please sign up first.' }
        if (user.passwordHash !== simpleHash(password)) return { success: false, error: 'Incorrect password.' }
        set({
          currentUser: { id: user.id, name: user.name, email: user.email, role: user.role, status: 'active' },
          isAuthenticated: true,
        })
        return { success: true, hasWorkspace: state.onboardingComplete }
      },

      setCurrentUser: (user) => set({ currentUser: user, isAuthenticated: true }),
      logout: () => set({ currentUser: null, isAuthenticated: false, activeWorkspaceId: null }),

      // ---- WORKSPACE ----
      switchWorkspace: (id) => set({ activeWorkspaceId: id }),

      createWorkspace: (ws) => {
        set((s) => ({
          workspaces: { ...s.workspaces, [ws.id]: emptyWorkspaceData(ws) },
          activeWorkspaceId: ws.id,
        }))
        return ws.id
      },

      setWorkspace: (workspace) => {
        const s = get()
        if (s.activeWorkspaceId && s.workspaces[s.activeWorkspaceId]) {
          set((st) => updateActive(st, () => ({ workspace })))
        } else {
          set((st) => ({
            workspaces: { ...st.workspaces, [workspace.id]: emptyWorkspaceData(workspace) },
            activeWorkspaceId: workspace.id,
          }))
        }
      },

      completeOnboarding: () => set({ onboardingComplete: true }),

      addMember: (member) => set((s) => updateActive(s, (ws) => ({
        members: [...ws.members, member],
      }))),

      // ---- BUDGET ----
      setBudgetCategories: (categories) => set((s) => updateActive(s, () => ({
        budgetCategories: categories,
      }))),

      updateBudgetCategory: (id, updates) => set((s) => updateActive(s, (ws) => ({
        budgetCategories: ws.budgetCategories.map((c) => c.id === id ? { ...c, ...updates } : c),
      }))),

      addPayment: (payment) => set((s) => updateActive(s, (ws) => {
        const updatedCats = payment.categoryId
          ? ws.budgetCategories.map((c) => c.id === payment.categoryId ? { ...c, spent: c.spent + payment.amount } : c)
          : ws.budgetCategories
        return { payments: [...ws.payments, payment], budgetCategories: updatedCats }
      })),

      updatePayment: (id, updates) => set((s) => updateActive(s, (ws) => {
        const old = ws.payments.find((p) => p.id === id)
        let cats = ws.budgetCategories
        if (old && updates.amount !== undefined && old.categoryId) {
          const delta = updates.amount - old.amount
          cats = ws.budgetCategories.map((c) => c.id === old.categoryId ? { ...c, spent: c.spent + delta } : c)
        }
        return { payments: ws.payments.map((p) => p.id === id ? { ...p, ...updates } : p), budgetCategories: cats }
      })),

      // ---- VENDORS ----
      toggleVendorShortlist: (id) => set((s) => updateActive(s, (ws) => ({
        vendors: ws.vendors.map((v) => v.id === id ? { ...v, isShortlisted: !v.isShortlisted } : v),
      }))),

      onboardVendor: (id) => set((s) => updateActive(s, (ws) => ({
        vendors: ws.vendors.map((v) => v.id === id ? { ...v, isOnboarded: true, status: 'contacted' } : v),
      }))),

      addVendor: (vendor) => set((s) => updateActive(s, (ws) => ({
        vendors: [...ws.vendors, vendor],
      }))),

      // ---- TASKS ----
      addTask: (task) => set((s) => updateActive(s, (ws) => ({ tasks: [...ws.tasks, task] }))),
      updateTask: (id, updates) => set((s) => updateActive(s, (ws) => ({
        tasks: ws.tasks.map((t) => t.id === id ? { ...t, ...updates } : t),
      }))),
      deleteTask: (id) => set((s) => updateActive(s, (ws) => ({
        tasks: ws.tasks.filter((t) => t.id !== id),
      }))),

      // ---- GUESTS ----
      addGuest: (guest) => set((s) => updateActive(s, (ws) => ({ guests: [...ws.guests, guest] }))),
      updateGuest: (id, updates) => set((s) => updateActive(s, (ws) => ({
        guests: ws.guests.map((g) => g.id === id ? { ...g, ...updates } : g),
      }))),
      deleteGuest: (id) => set((s) => updateActive(s, (ws) => ({
        guests: ws.guests.filter((g) => g.id !== id),
      }))),

      // ---- MESSAGES ----
      addMessage: (message) => set((s) => updateActive(s, (ws) => ({
        messages: [...ws.messages, message],
      }))),

      // ---- APPROVALS ----
      addApproval: (approval) => set((s) => updateActive(s, (ws) => ({
        approvals: [...ws.approvals, approval],
      }))),
      updateApproval: (id, updates) => set((s) => updateActive(s, (ws) => ({
        approvals: ws.approvals.map((a) => a.id === id ? { ...a, ...updates } : a),
      }))),

      // ---- NOTIFICATIONS ----
      markNotificationRead: (id) => set((s) => updateActive(s, (ws) => ({
        notifications: ws.notifications.map((n) => n.id === id ? { ...n, isRead: true } : n),
      }))),
      markAllNotificationsRead: () => set((s) => updateActive(s, (ws) => ({
        notifications: ws.notifications.map((n) => ({ ...n, isRead: true })),
      }))),

      // ---- EVENTS ----
      addWeddingEvent: (event) => set((s) => updateActive(s, (ws) => ({
        weddingEvents: [...ws.weddingEvents, event],
      }))),
      updateWeddingEvent: (id, updates) => set((s) => updateActive(s, (ws) => ({
        weddingEvents: ws.weddingEvents.map((e) => e.id === id ? { ...e, ...updates } : e),
      }))),
      deleteWeddingEvent: (id) => set((s) => updateActive(s, (ws) => ({
        weddingEvents: ws.weddingEvents.filter((e) => e.id !== id),
      }))),
      setWeddingEvents: (events) => set((s) => updateActive(s, () => ({
        weddingEvents: events,
      }))),

      // ---- SHAGUN ----
      addShagunGift: (gift) => set((s) => updateActive(s, (ws) => ({
        shagunGifts: [...ws.shagunGifts, gift],
      }))),
      updateShagunGift: (id, updates) => set((s) => updateActive(s, (ws) => ({
        shagunGifts: ws.shagunGifts.map((g) => g.id === id ? { ...g, ...updates } : g),
      }))),
      deleteShagunGift: (id) => set((s) => updateActive(s, (ws) => ({
        shagunGifts: ws.shagunGifts.filter((g) => g.id !== id),
      }))),

      // ---- DEMO: Couple mode (single workspace) ----
      initializeDemoData: () => {
        const ws1 = buildDemoWorkspace1()
        set({
          workspaces: { 'ws-001': ws1 },
          activeWorkspaceId: 'ws-001',
          onboardingComplete: true,
        })
      },

      // ---- DEMO: Planner mode (3 workspaces) ----
      initializePlannerDemo: () => {
        const ws1 = buildDemoWorkspace1()
        const ws2 = buildDemoWorkspace2()
        const ws3 = buildDemoWorkspace3()
        set({
          workspaces: { 'ws-001': ws1, 'ws-002': ws2, 'ws-003': ws3 },
          activeWorkspaceId: null, // planner starts at workspace selector
          onboardingComplete: true,
        })
      },
    }),
    {
      name: 'wedding-portal-storage',
      version: 4,
      partialize: (state) => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
        onboardingComplete: state.onboardingComplete,
        userRegistry: state.userRegistry,
        workspaces: state.workspaces,
        activeWorkspaceId: state.activeWorkspaceId,
      }),
    }
  )
)

// ============================================================
// HOOK: useActiveWorkspace — reads from active workspace
// All pages use this instead of useWeddingStore directly
// ============================================================

export function useActiveWorkspace() {
  const store = useWeddingStore()
  const ws = store.activeWorkspaceId ? store.workspaces[store.activeWorkspaceId] : null

  return {
    // Auth
    currentUser: store.currentUser,
    isAuthenticated: store.isAuthenticated,
    onboardingComplete: store.onboardingComplete,

    // Active workspace data (fallback to empty arrays)
    workspace: ws?.workspace || null,
    members: ws?.members || [],
    budgetCategories: ws?.budgetCategories || [],
    payments: ws?.payments || [],
    vendors: ws?.vendors || [],
    tasks: ws?.tasks || [],
    guests: ws?.guests || [],
    messageThreads: ws?.messageThreads || [],
    messages: ws?.messages || [],
    timelineEvents: ws?.timelineEvents || [],
    approvals: ws?.approvals || [],
    notifications: ws?.notifications || [],
    weddingEvents: ws?.weddingEvents || [],
    shagunGifts: ws?.shagunGifts || [],

    // Multi-workspace
    workspaces: store.workspaces,
    activeWorkspaceId: store.activeWorkspaceId,
    switchWorkspace: store.switchWorkspace,
    createWorkspace: store.createWorkspace,

    // All actions (operate on active workspace)
    setCurrentUser: store.setCurrentUser,
    logout: store.logout,
    setWorkspace: store.setWorkspace,
    completeOnboarding: store.completeOnboarding,
    addMember: store.addMember,
    setBudgetCategories: store.setBudgetCategories,
    updateBudgetCategory: store.updateBudgetCategory,
    addPayment: store.addPayment,
    updatePayment: store.updatePayment,
    toggleVendorShortlist: store.toggleVendorShortlist,
    onboardVendor: store.onboardVendor,
    addVendor: store.addVendor,
    addTask: store.addTask,
    updateTask: store.updateTask,
    deleteTask: store.deleteTask,
    addGuest: store.addGuest,
    updateGuest: store.updateGuest,
    deleteGuest: store.deleteGuest,
    addMessage: store.addMessage,
    addApproval: store.addApproval,
    updateApproval: store.updateApproval,
    markNotificationRead: store.markNotificationRead,
    markAllNotificationsRead: store.markAllNotificationsRead,
    addWeddingEvent: store.addWeddingEvent,
    updateWeddingEvent: store.updateWeddingEvent,
    deleteWeddingEvent: store.deleteWeddingEvent,
    setWeddingEvents: store.setWeddingEvents,
    addShagunGift: store.addShagunGift,
    updateShagunGift: store.updateShagunGift,
    deleteShagunGift: store.deleteShagunGift,
    initializeDemoData: store.initializeDemoData,
    initializePlannerDemo: store.initializePlannerDemo,
  }
}
