-- ============================================
-- WeddingOS Supabase Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. PROFILES (extends Supabase auth.users)
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'couple' CHECK (role IN ('couple', 'planner', 'vendor', 'family')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    'couple'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- 2. WORKSPACES
-- ============================================
CREATE TABLE workspaces (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  couple_name_1 TEXT NOT NULL DEFAULT '',
  couple_name_2 TEXT NOT NULL DEFAULT '',
  wedding_date DATE,
  location TEXT DEFAULT '',
  venue TEXT DEFAULT '',
  guest_count INTEGER DEFAULT 0,
  total_budget NUMERIC DEFAULT 0,
  currency TEXT DEFAULT '₹',
  priorities TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_workspaces_user ON workspaces(user_id);

-- ============================================
-- 3. WORKSPACE MEMBERS
-- ============================================
CREATE TABLE workspace_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'family' CHECK (role IN ('couple', 'planner', 'vendor', 'family')),
  status TEXT NOT NULL DEFAULT 'invited' CHECK (status IN ('active', 'invited', 'pending')),
  user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_members_workspace ON workspace_members(workspace_id);

-- ============================================
-- 4. BUDGET CATEGORIES
-- ============================================
CREATE TABLE budget_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  icon TEXT DEFAULT '💰',
  allocated NUMERIC DEFAULT 0,
  color TEXT DEFAULT '#C9956C',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_budget_cats_workspace ON budget_categories(workspace_id);

-- ============================================
-- 5. PAYMENTS
-- ============================================
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  category_id UUID REFERENCES budget_categories(id) ON DELETE SET NULL,
  vendor_name TEXT NOT NULL,
  amount NUMERIC NOT NULL DEFAULT 0,
  due_date DATE,
  paid_date DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('paid', 'pending', 'overdue')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_workspace ON payments(workspace_id);

-- ============================================
-- 6. VENDORS
-- ============================================
CREATE TABLE vendors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT DEFAULT '',
  price_range TEXT DEFAULT '',
  min_price NUMERIC DEFAULT 0,
  max_price NUMERIC DEFAULT 0,
  rating NUMERIC DEFAULT 0,
  review_count INTEGER DEFAULT 0,
  location TEXT DEFAULT '',
  tags TEXT[] DEFAULT '{}',
  image TEXT DEFAULT '',
  contact TEXT DEFAULT '',
  website TEXT,
  is_shortlisted BOOLEAN DEFAULT FALSE,
  is_onboarded BOOLEAN DEFAULT FALSE,
  status TEXT CHECK (status IN ('contacted', 'negotiating', 'booked', 'confirmed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_vendors_workspace ON vendors(workspace_id);

-- ============================================
-- 7. TASKS
-- ============================================
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  due_date DATE,
  assigned_to TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tasks_workspace ON tasks(workspace_id);

-- ============================================
-- 8. GUESTS
-- ============================================
CREATE TABLE guests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT DEFAULT '',
  email TEXT,
  phone TEXT,
  rsvp_status TEXT NOT NULL DEFAULT 'invited' CHECK (rsvp_status IN ('invited', 'confirmed', 'declined', 'maybe')),
  side TEXT DEFAULT 'both' CHECK (side IN ('bride', 'groom', 'both')),
  meal_preference TEXT,
  dietary_restrictions TEXT,
  table_number INTEGER,
  plus_one BOOLEAN DEFAULT FALSE,
  plus_one_name TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_guests_workspace ON guests(workspace_id);

-- ============================================
-- 9. TIMELINE EVENTS
-- ============================================
CREATE TABLE timeline_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  event_date DATE NOT NULL,
  event_time TEXT,
  category TEXT DEFAULT 'milestone' CHECK (category IN ('milestone', 'ceremony', 'reception', 'vendor', 'task')),
  status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'in_progress', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_timeline_workspace ON timeline_events(workspace_id);

-- ============================================
-- 10. APPROVALS
-- ============================================
CREATE TABLE approvals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  requested_by TEXT NOT NULL,
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  category TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  comments TEXT,
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_approvals_workspace ON approvals(workspace_id);

-- ============================================
-- 11. MESSAGES & THREADS
-- ============================================
CREATE TABLE message_threads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  participants TEXT[] DEFAULT '{}',
  last_message TEXT,
  last_message_time TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  thread_id UUID NOT NULL REFERENCES message_threads(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  sender_role TEXT DEFAULT 'couple',
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_thread ON messages(thread_id);
CREATE INDEX idx_messages_workspace ON messages(workspace_id);

-- ============================================
-- 12. NOTIFICATIONS
-- ============================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'reminder')),
  is_read BOOLEAN DEFAULT FALSE,
  link TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_workspace ON notifications(workspace_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/update their own profile
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Workspaces: users can CRUD their own workspaces
CREATE POLICY "Users can view own workspaces" ON workspaces FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create workspaces" ON workspaces FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own workspaces" ON workspaces FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own workspaces" ON workspaces FOR DELETE USING (auth.uid() = user_id);

-- Helper function: check if user owns the workspace
CREATE OR REPLACE FUNCTION user_owns_workspace(ws_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (SELECT 1 FROM workspaces WHERE id = ws_id AND user_id = auth.uid());
$$ LANGUAGE sql SECURITY DEFINER;

-- All workspace-scoped tables: users can CRUD if they own the workspace
-- Budget Categories
CREATE POLICY "workspace_owner_select" ON budget_categories FOR SELECT USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_insert" ON budget_categories FOR INSERT WITH CHECK (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_update" ON budget_categories FOR UPDATE USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_delete" ON budget_categories FOR DELETE USING (user_owns_workspace(workspace_id));

-- Payments
CREATE POLICY "workspace_owner_select" ON payments FOR SELECT USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_insert" ON payments FOR INSERT WITH CHECK (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_update" ON payments FOR UPDATE USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_delete" ON payments FOR DELETE USING (user_owns_workspace(workspace_id));

-- Vendors
CREATE POLICY "workspace_owner_select" ON vendors FOR SELECT USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_insert" ON vendors FOR INSERT WITH CHECK (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_update" ON vendors FOR UPDATE USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_delete" ON vendors FOR DELETE USING (user_owns_workspace(workspace_id));

-- Tasks
CREATE POLICY "workspace_owner_select" ON tasks FOR SELECT USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_insert" ON tasks FOR INSERT WITH CHECK (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_update" ON tasks FOR UPDATE USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_delete" ON tasks FOR DELETE USING (user_owns_workspace(workspace_id));

-- Guests
CREATE POLICY "workspace_owner_select" ON guests FOR SELECT USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_insert" ON guests FOR INSERT WITH CHECK (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_update" ON guests FOR UPDATE USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_delete" ON guests FOR DELETE USING (user_owns_workspace(workspace_id));

-- Timeline Events
CREATE POLICY "workspace_owner_select" ON timeline_events FOR SELECT USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_insert" ON timeline_events FOR INSERT WITH CHECK (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_update" ON timeline_events FOR UPDATE USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_delete" ON timeline_events FOR DELETE USING (user_owns_workspace(workspace_id));

-- Approvals
CREATE POLICY "workspace_owner_select" ON approvals FOR SELECT USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_insert" ON approvals FOR INSERT WITH CHECK (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_update" ON approvals FOR UPDATE USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_delete" ON approvals FOR DELETE USING (user_owns_workspace(workspace_id));

-- Workspace Members
CREATE POLICY "workspace_owner_select" ON workspace_members FOR SELECT USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_insert" ON workspace_members FOR INSERT WITH CHECK (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_update" ON workspace_members FOR UPDATE USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_delete" ON workspace_members FOR DELETE USING (user_owns_workspace(workspace_id));

-- Message Threads
CREATE POLICY "workspace_owner_select" ON message_threads FOR SELECT USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_insert" ON message_threads FOR INSERT WITH CHECK (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_update" ON message_threads FOR UPDATE USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_delete" ON message_threads FOR DELETE USING (user_owns_workspace(workspace_id));

-- Messages
CREATE POLICY "workspace_owner_select" ON messages FOR SELECT USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_insert" ON messages FOR INSERT WITH CHECK (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_update" ON messages FOR UPDATE USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_delete" ON messages FOR DELETE USING (user_owns_workspace(workspace_id));

-- Notifications
CREATE POLICY "workspace_owner_select" ON notifications FOR SELECT USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_insert" ON notifications FOR INSERT WITH CHECK (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_update" ON notifications FOR UPDATE USING (user_owns_workspace(workspace_id));
CREATE POLICY "workspace_owner_delete" ON notifications FOR DELETE USING (user_owns_workspace(workspace_id));
