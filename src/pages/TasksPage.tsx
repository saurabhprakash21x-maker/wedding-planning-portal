import { useState } from 'react'
import {
  Box, Button, Card, Group, Stack, Text, Title, Badge, ActionIcon,
  TextInput, Select, Modal, Textarea, SimpleGrid, Paper, Progress,
  Menu, Tooltip, SegmentedControl, Checkbox, Divider, ScrollArea,
  ThemeIcon, rem,
} from '@mantine/core'
import {
  IconPlus, IconSearch, IconFilter, IconCheck, IconClock,
  IconCircleDashed, IconTrash, IconEdit, IconDotsVertical,
  IconCalendar, IconUser, IconFlag, IconLayoutKanban,
  IconLayoutList, IconChevronDown, IconChevronRight,
  IconGripVertical, IconArrowUp, IconArrowRight, IconArrowDown,
} from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'
import { useActiveWorkspace, type Task } from '../store/useWeddingStore'

const STATUS_CONFIG = {
  todo: { label: 'To Do', color: '#e8590c', bg: '#fff4e6', icon: IconCircleDashed },
  in_progress: { label: 'Working on it', color: '#f59f00', bg: '#fff9db', icon: IconClock },
  done: { label: 'Done', color: '#2f9e44', bg: '#ebfbee', icon: IconCheck },
}

const PRIORITY_CONFIG = {
  high: { label: 'High', color: '#e03131', icon: IconArrowUp },
  medium: { label: 'Medium', color: '#f59f00', icon: IconArrowRight },
  low: { label: 'Low', color: '#868e96', icon: IconArrowDown },
}

const CATEGORIES = ['Venue', 'Catering', 'Photography', 'Decoration', 'Music & DJ', 'Attire', 'Invitations', 'Honeymoon', 'Beauty', 'Logistics', 'Events', 'Other']

function generateStarterTasksForWorkspace(
  workspace: { weddingDate: string | null; location: string; venue: string; guestCount: number; priorities: string[] },
  addTask: (task: Task) => void,
) {
  const wd = workspace.weddingDate ? new Date(workspace.weddingDate) : new Date(Date.now() + 365 * 86400000)
  const now = new Date()
  const daysUntil = Math.max(30, Math.round((wd.getTime() - now.getTime()) / 86400000))
  const guests = workspace.guestCount || 100
  const venueName = workspace.venue || 'your venue'
  const loc = workspace.location || 'your city'
  const priorities = workspace.priorities || []

  const offsetDate = (base: Date, days: number) => {
    const d = new Date(base)
    d.setDate(d.getDate() + days)
    return d.toISOString().split('T')[0]
  }

  const coreTasks: { title: string; desc: string; cat: string; priority: 'high' | 'medium' | 'low'; daysBefore: number }[] = [
    { title: 'Research and shortlist venues', desc: `Find 3-5 venues in ${loc} that fit your guest count of ${guests}`, cat: 'Venue', priority: 'high', daysBefore: Math.min(daysUntil - 7, 300) },
    { title: 'Visit shortlisted venues', desc: 'Schedule site visits and compare pricing, capacity, and amenities', cat: 'Venue', priority: 'high', daysBefore: Math.min(daysUntil - 14, 270) },
    { title: 'Book and sign venue contract', desc: `Finalize booking with ${venueName} and pay deposit`, cat: 'Venue', priority: 'high', daysBefore: Math.min(daysUntil - 21, 240) },
    { title: 'Research caterers', desc: `Find caterers that can serve ${guests} guests`, cat: 'Catering', priority: 'high', daysBefore: Math.round(daysUntil * 0.6) },
    { title: 'Schedule food tasting', desc: 'Book tasting sessions with top 2-3 caterers', cat: 'Catering', priority: 'medium', daysBefore: Math.round(daysUntil * 0.5) },
    { title: 'Finalize catering menu', desc: `Confirm menu for ${guests} guests including dietary options`, cat: 'Catering', priority: 'high', daysBefore: Math.round(daysUntil * 0.3) },
    { title: 'Confirm final guest count with caterer', desc: 'Send final headcount and seating arrangement', cat: 'Catering', priority: 'high', daysBefore: 14 },
    { title: 'Research photographers', desc: 'Review portfolios and shortlist 3-5 photographers', cat: 'Photography', priority: 'high', daysBefore: Math.round(daysUntil * 0.7) },
    { title: 'Book photographer', desc: 'Sign contract and pay advance for wedding photography', cat: 'Photography', priority: 'high', daysBefore: Math.round(daysUntil * 0.55) },
    { title: 'Plan pre-wedding photoshoot', desc: `Schedule pre-wedding shoot in ${loc}`, cat: 'Photography', priority: 'medium', daysBefore: Math.round(daysUntil * 0.25) },
    { title: 'Decide decoration theme', desc: 'Choose color palette, floral style, and overall aesthetic', cat: 'Decoration', priority: 'medium', daysBefore: Math.round(daysUntil * 0.5) },
    { title: 'Book decorator', desc: 'Finalize decorator and share mood board', cat: 'Decoration', priority: 'high', daysBefore: Math.round(daysUntil * 0.4) },
    { title: 'Shop for wedding outfits', desc: 'Start shopping for bridal and groom attire', cat: 'Attire', priority: 'high', daysBefore: Math.round(daysUntil * 0.5) },
    { title: 'Final outfit fitting', desc: 'Schedule final alterations and fitting', cat: 'Attire', priority: 'medium', daysBefore: 21 },
    { title: 'Design wedding invitations', desc: `Create invitation design for ${guests} guests`, cat: 'Invitations', priority: 'medium', daysBefore: Math.round(daysUntil * 0.45) },
    { title: 'Send out invitations', desc: `Mail/share invitations to all ${guests} guests`, cat: 'Invitations', priority: 'high', daysBefore: Math.round(daysUntil * 0.3) },
    { title: 'Follow up on RSVPs', desc: "Contact guests who haven't responded", cat: 'Invitations', priority: 'medium', daysBefore: 21 },
    { title: 'Book DJ / music band', desc: 'Research and book entertainment for reception', cat: 'Music & DJ', priority: 'medium', daysBefore: Math.round(daysUntil * 0.45) },
    { title: 'Share song preferences', desc: 'Create playlist and share must-play / do-not-play lists', cat: 'Music & DJ', priority: 'low', daysBefore: 14 },
    { title: 'Research honeymoon destinations', desc: 'Shortlist destinations and compare packages', cat: 'Honeymoon', priority: 'medium', daysBefore: Math.round(daysUntil * 0.5) },
    { title: 'Book honeymoon flights & hotel', desc: 'Finalize and book travel arrangements', cat: 'Honeymoon', priority: 'medium', daysBefore: Math.round(daysUntil * 0.25) },
    { title: 'Arrange guest accommodation', desc: `Block hotel rooms for outstation guests near ${venueName}`, cat: 'Logistics', priority: 'medium', daysBefore: Math.round(daysUntil * 0.3) },
    { title: 'Plan transportation', desc: 'Arrange transport for guests, bridal party, and vendors', cat: 'Logistics', priority: 'medium', daysBefore: 14 },
    { title: 'Create seating arrangement', desc: `Plan table assignments for ${guests} guests`, cat: 'Logistics', priority: 'medium', daysBefore: 10 },
    { title: 'Plan mehendi ceremony', desc: 'Book mehendi artist and plan the event', cat: 'Events', priority: 'medium', daysBefore: Math.round(daysUntil * 0.2) },
    { title: 'Plan sangeet night', desc: 'Organize performances, music, and choreography', cat: 'Events', priority: 'medium', daysBefore: Math.round(daysUntil * 0.2) },
    { title: 'Plan wedding rehearsal', desc: 'Schedule rehearsal and rehearsal dinner', cat: 'Events', priority: 'low', daysBefore: 7 },
    { title: 'Book makeup artist', desc: 'Research and book bridal makeup artist', cat: 'Beauty', priority: 'medium', daysBefore: Math.round(daysUntil * 0.4) },
    { title: 'Schedule bridal trial', desc: 'Book trial makeup and hair session', cat: 'Beauty', priority: 'medium', daysBefore: 30 },
    { title: 'Get wedding insurance', desc: 'Research and purchase wedding insurance policy', cat: 'Other', priority: 'low', daysBefore: Math.round(daysUntil * 0.6) },
    { title: 'Apply for marriage license', desc: 'Complete paperwork for legal marriage registration', cat: 'Other', priority: 'high', daysBefore: 30 },
    { title: 'Write wedding vows', desc: 'Prepare personal vows for the ceremony', cat: 'Other', priority: 'low', daysBefore: 14 },
  ]

  if (priorities.includes('Videography')) {
    coreTasks.push(
      { title: 'Book videographer', desc: 'Research and book cinematic wedding videographer', cat: 'Photography', priority: 'high', daysBefore: Math.round(daysUntil * 0.55) },
    )
  }
  if (priorities.includes('Cake')) {
    coreTasks.push(
      { title: 'Wedding cake tasting', desc: 'Visit bakeries for cake tasting and selection', cat: 'Catering', priority: 'low', daysBefore: Math.round(daysUntil * 0.3) },
    )
  }
  if (guests > 200) {
    coreTasks.push(
      { title: 'Hire event coordinator', desc: `With ${guests} guests, consider hiring a day-of coordinator`, cat: 'Logistics', priority: 'high', daysBefore: Math.round(daysUntil * 0.5) },
    )
  }

  coreTasks.forEach((t, i) => {
    const dueDate = offsetDate(wd, -t.daysBefore)
    addTask({
      id: `starter-${Date.now()}-${i}`,
      title: t.title,
      description: t.desc,
      category: t.cat,
      status: 'todo',
      priority: t.priority,
      dueDate,
    })
  })

  return coreTasks.length
}

export default function TasksPage() {
  const { tasks, addTask, updateTask, deleteTask, members, workspace, weddingEvents } = useActiveWorkspace()
  const [view, setView] = useState<'board' | 'table'>('board')
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState<string | null>(null)
  const [filterPriority, setFilterPriority] = useState<string | null>(null)
  const [filterEvent, setFilterEvent] = useState<string | null>(null)
  const [taskModal, setTaskModal] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set())
  const [newTask, setNewTask] = useState({
    title: '', description: '', category: '', priority: 'medium' as 'low' | 'medium' | 'high',
    dueDate: '', assignedTo: '', status: 'todo' as 'todo' | 'in_progress' | 'done',
  })

  const eventFilterOptions = weddingEvents.map((e) => ({ value: e.id, label: `${e.icon} ${e.name}` }))

  // Filter tasks
  const filtered = tasks.filter((t) => {
    if (search && !t.title.toLowerCase().includes(search.toLowerCase()) && !t.description.toLowerCase().includes(search.toLowerCase())) return false
    if (filterCategory && t.category !== filterCategory) return false
    if (filterPriority && t.priority !== filterPriority) return false
    if (filterEvent && t.eventId !== filterEvent) return false
    return true
  })

  // Group by category for board view
  const groupedByStatus = {
    todo: filtered.filter((t) => t.status === 'todo'),
    in_progress: filtered.filter((t) => t.status === 'in_progress'),
    done: filtered.filter((t) => t.status === 'done'),
  }

  // Group by category for table view
  const categories = [...new Set(filtered.map((t) => t.category))].sort()

  const totalTasks = tasks.length
  const doneTasks = tasks.filter((t) => t.status === 'done').length
  const progressPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0

  const toggleGroup = (group: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(group)) next.delete(group)
      else next.add(group)
      return next
    })
  }

  const handleSaveTask = () => {
    if (!newTask.title) {
      notifications.show({ title: 'Title required', message: 'Please enter a task title', color: 'red' })
      return
    }
    if (editingTask) {
      updateTask(editingTask.id, { ...newTask })
      notifications.show({ title: 'Task updated', message: `"${newTask.title}" has been updated`, color: 'green' })
    } else {
      addTask({ id: 'task-' + Date.now(), ...newTask })
      notifications.show({ title: 'Task created', message: `"${newTask.title}" added to your tasks`, color: 'green' })
    }
    setTaskModal(false)
    setEditingTask(null)
    setNewTask({ title: '', description: '', category: '', priority: 'medium', dueDate: '', assignedTo: '', status: 'todo' })
  }

  const openEditTask = (task: Task) => {
    setEditingTask(task)
    setNewTask({
      title: task.title, description: task.description, category: task.category,
      priority: task.priority, dueDate: task.dueDate, assignedTo: task.assignedTo || '',
      status: task.status,
    })
    setTaskModal(true)
  }

  const cycleStatus = (task: Task) => {
    const order: Task['status'][] = ['todo', 'in_progress', 'done']
    const idx = order.indexOf(task.status)
    const next = order[(idx + 1) % order.length]
    updateTask(task.id, {
      status: next,
      completedAt: next === 'done' ? new Date().toISOString() : undefined,
    })
  }

  const StatusBadge = ({ status, onClick }: { status: Task['status']; onClick?: () => void }) => {
    const cfg = STATUS_CONFIG[status]
    return (
      <Badge
        size="sm"
        variant="filled"
        style={{
          background: cfg.color,
          cursor: onClick ? 'pointer' : 'default',
          fontWeight: 600,
          letterSpacing: '0.3px',
        }}
        leftSection={<cfg.icon size={12} />}
        onClick={onClick}
      >
        {cfg.label}
      </Badge>
    )
  }

  const PriorityBadge = ({ priority }: { priority: Task['priority'] }) => {
    const cfg = PRIORITY_CONFIG[priority]
    return (
      <Tooltip label={`${cfg.label} Priority`}>
        <Badge size="xs" variant="light" color={priority === 'high' ? 'red' : priority === 'medium' ? 'yellow' : 'gray'}>
          <Group gap={2}>
            <cfg.icon size={10} />
            {cfg.label}
          </Group>
        </Badge>
      </Tooltip>
    )
  }

  const TaskRow = ({ task }: { task: Task }) => {
    const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'
    return (
      <Paper
        p="sm"
        radius="md"
        style={{
          border: '1px solid #f0ebe5',
          borderLeft: `4px solid ${STATUS_CONFIG[task.status].color}`,
          opacity: task.status === 'done' ? 0.75 : 1,
          transition: 'all 0.15s ease',
        }}
      >
        <Group justify="space-between" wrap="nowrap" gap="sm">
          {/* Left: Status + Title */}
          <Group gap="sm" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
            <ActionIcon
              size="sm"
              variant="light"
              radius="xl"
              color={task.status === 'done' ? 'green' : task.status === 'in_progress' ? 'yellow' : 'gray'}
              onClick={() => cycleStatus(task)}
            >
              {task.status === 'done' ? <IconCheck size={14} /> : task.status === 'in_progress' ? <IconClock size={14} /> : <IconCircleDashed size={14} />}
            </ActionIcon>
            <Box style={{ flex: 1, minWidth: 0 }}>
              <Text
                size="sm"
                fw={500}
                truncate
                td={task.status === 'done' ? 'line-through' : undefined}
                c={task.status === 'done' ? 'dimmed' : undefined}
              >
                {task.title}
              </Text>
              {task.description && (
                <Text size="xs" c="dimmed" truncate>{task.description}</Text>
              )}
            </Box>
          </Group>

          {/* Middle: Meta */}
          <Group gap="xs" wrap="nowrap" visibleFrom="sm">
            <PriorityBadge priority={task.priority} />
            {task.category && (
              <Badge size="xs" variant="light" color="roseGold">{task.category}</Badge>
            )}
          </Group>

          {/* Right: Date + Actions */}
          <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
            {task.dueDate && (
              <Tooltip label={`Due: ${new Date(task.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}>
                <Badge
                  size="xs"
                  variant="light"
                  color={isOverdue ? 'red' : 'gray'}
                  leftSection={<IconCalendar size={10} />}
                >
                  {new Date(task.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </Badge>
              </Tooltip>
            )}
            {task.assignedTo && (
              <Tooltip label={task.assignedTo}>
                <Badge size="xs" variant="light" color="blue" leftSection={<IconUser size={10} />}>
                  {task.assignedTo.split(' ')[0]}
                </Badge>
              </Tooltip>
            )}
            <Menu width={160} position="bottom-end" shadow="md">
              <Menu.Target>
                <ActionIcon size="sm" variant="subtle" color="gray">
                  <IconDotsVertical size={14} />
                </ActionIcon>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item leftSection={<IconEdit size={14} />} onClick={() => openEditTask(task)}>Edit</Menu.Item>
                <Menu.Divider />
                {(['todo', 'in_progress', 'done'] as const).filter((s) => s !== task.status).map((s) => (
                  <Menu.Item
                    key={s}
                    leftSection={<Box w={8} h={8} style={{ borderRadius: '50%', background: STATUS_CONFIG[s].color }} />}
                    onClick={() => updateTask(task.id, { status: s, completedAt: s === 'done' ? new Date().toISOString() : undefined })}
                  >
                    {STATUS_CONFIG[s].label}
                  </Menu.Item>
                ))}
                <Menu.Divider />
                <Menu.Item color="red" leftSection={<IconTrash size={14} />} onClick={() => {
                  deleteTask(task.id)
                  notifications.show({ title: 'Task deleted', message: `"${task.title}" removed`, color: 'red' })
                }}>Delete</Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </Paper>
    )
  }

  return (
    <Box pb="xl">
      {/* Header */}
      <Group justify="space-between" mb="md">
        <Box>
          <Title order={2} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>
            Tasks
          </Title>
          <Text c="dimmed" size="sm">Manage your wedding planning checklist</Text>
        </Box>
        <Button
          leftSection={<IconPlus size={16} />}
          onClick={() => { setEditingTask(null); setNewTask({ title: '', description: '', category: '', priority: 'medium', dueDate: '', assignedTo: '', status: 'todo' }); setTaskModal(true) }}
          style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}
        >
          New Task
        </Button>
      </Group>

      {/* Empty State: Generate Starter Tasks */}
      {tasks.length === 0 && workspace && (
        <Card radius="xl" p="xl" mb="md" style={{ border: '2px dashed rgba(201,149,108,0.4)', background: 'rgba(201,149,108,0.04)', textAlign: 'center' }}>
          <Stack align="center" gap="md">
            <IconCheck size={48} color="#C9956C" style={{ opacity: 0.5 }} />
            <Title order={3} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>
              No tasks yet!
            </Title>
            <Text c="dimmed" size="sm" maw={400}>
              Get started with a personalized wedding checklist based on your wedding details.
              We'll create 30+ tasks with smart due dates based on your wedding date.
            </Text>
            <Button
              size="lg"
              leftSection={<IconPlus size={18} />}
              onClick={() => {
                const count = generateStarterTasksForWorkspace(workspace, addTask)
                notifications.show({
                  title: '🎉 Starter tasks created!',
                  message: `${count} personalized tasks have been added to your checklist`,
                  color: 'green',
                })
              }}
              style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}
            >
              Generate Wedding Checklist
            </Button>
          </Stack>
        </Card>
      )}

      {/* Progress Bar */}
      <Card radius="xl" p="md" mb="md" style={{ border: '1px solid #f0ebe5' }}>
        <Group justify="space-between" mb="xs">
          <Group gap="md">
            <Text size="sm" fw={600}>{doneTasks} of {totalTasks} tasks completed</Text>
            <Badge size="sm" color={progressPct === 100 ? 'green' : 'roseGold'} variant="light">{progressPct}%</Badge>
          </Group>
          <Group gap="xs">
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <Badge key={key} size="xs" variant="light" color={key === 'done' ? 'green' : key === 'in_progress' ? 'yellow' : 'orange'}>
                {groupedByStatus[key as keyof typeof groupedByStatus].length} {cfg.label}
              </Badge>
            ))}
          </Group>
        </Group>
        <Progress
          value={progressPct}
          color={progressPct === 100 ? 'green' : '#C9956C'}
          size="lg"
          radius="xl"
          striped={progressPct < 100}
          animated={progressPct < 100}
        />
      </Card>

      {/* Toolbar */}
      <Group justify="space-between" mb="md">
        <Group gap="sm">
          <TextInput
            placeholder="Search tasks..."
            leftSection={<IconSearch size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            radius="md"
            style={{ width: 240 }}
          />
          <Select
            placeholder="Category"
            data={CATEGORIES.map((c) => ({ value: c, label: c }))}
            value={filterCategory}
            onChange={setFilterCategory}
            clearable
            radius="md"
            style={{ width: 160 }}
            leftSection={<IconFilter size={14} />}
          />
          <Select
            placeholder="Priority"
            data={[
              { value: 'high', label: '🔴 High' },
              { value: 'medium', label: '🟡 Medium' },
              { value: 'low', label: '⚪ Low' },
            ]}
            value={filterPriority}
            onChange={setFilterPriority}
            clearable
            radius="md"
            style={{ width: 140 }}
          />
          {weddingEvents.length > 0 && (
            <Select
              placeholder="🎪 Event"
              data={eventFilterOptions}
              value={filterEvent}
              onChange={setFilterEvent}
              clearable
              radius="md"
              style={{ width: 180 }}
            />
          )}
        </Group>
        <SegmentedControl
          value={view}
          onChange={(v) => setView(v as 'board' | 'table')}
          data={[
            { value: 'board', label: <Group gap={4}><IconLayoutKanban size={14} /><Text size="xs">Board</Text></Group> },
            { value: 'table', label: <Group gap={4}><IconLayoutList size={14} /><Text size="xs">List</Text></Group> },
          ]}
          radius="md"
          size="xs"
        />
      </Group>

      {/* Board View (Monday-style columns) */}
      {view === 'board' && (
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
          {(Object.entries(groupedByStatus) as [Task['status'], Task[]][]).map(([status, statusTasks]) => {
            const cfg = STATUS_CONFIG[status]
            return (
              <Card key={status} radius="xl" p={0} style={{ border: '1px solid #f0ebe5', overflow: 'hidden' }}>
                {/* Column Header */}
                <Box
                  p="md"
                  style={{
                    background: cfg.bg,
                    borderBottom: `3px solid ${cfg.color}`,
                  }}
                >
                  <Group justify="space-between">
                    <Group gap="xs">
                      <Box w={12} h={12} style={{ borderRadius: '50%', background: cfg.color }} />
                      <Text fw={700} size="sm">{cfg.label}</Text>
                    </Group>
                    <Badge size="sm" variant="filled" style={{ background: cfg.color }}>
                      {statusTasks.length}
                    </Badge>
                  </Group>
                </Box>

                {/* Tasks */}
                <ScrollArea h={statusTasks.length > 4 ? 500 : undefined} p="sm">
                  <Stack gap="sm">
                    {statusTasks.length === 0 ? (
                      <Paper p="xl" radius="md" style={{ background: '#fdf8f4', textAlign: 'center' }}>
                        <cfg.icon size={24} color={cfg.color} style={{ opacity: 0.4 }} />
                        <Text size="xs" c="dimmed" mt="xs">No tasks</Text>
                      </Paper>
                    ) : (
                      statusTasks
                        .sort((a, b) => {
                          const pOrder = { high: 0, medium: 1, low: 2 }
                          return pOrder[a.priority] - pOrder[b.priority]
                        })
                        .map((task) => {
                          const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'
                          return (
                            <Paper
                              key={task.id}
                              p="sm"
                              radius="md"
                              style={{
                                border: '1px solid #f0ebe5',
                                cursor: 'pointer',
                                transition: 'box-shadow 0.15s',
                              }}
                              onClick={() => openEditTask(task)}
                            >
                              <Group justify="space-between" mb={4}>
                                <PriorityBadge priority={task.priority} />
                                <Menu width={140} position="bottom-end" shadow="sm">
                                  <Menu.Target>
                                    <ActionIcon size="xs" variant="subtle" color="gray" onClick={(e) => e.stopPropagation()}>
                                      <IconDotsVertical size={12} />
                                    </ActionIcon>
                                  </Menu.Target>
                                  <Menu.Dropdown>
                                    {(['todo', 'in_progress', 'done'] as const).filter((s) => s !== status).map((s) => (
                                      <Menu.Item
                                        key={s}
                                        leftSection={<Box w={8} h={8} style={{ borderRadius: '50%', background: STATUS_CONFIG[s].color }} />}
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          updateTask(task.id, { status: s, completedAt: s === 'done' ? new Date().toISOString() : undefined })
                                        }}
                                      >
                                        {STATUS_CONFIG[s].label}
                                      </Menu.Item>
                                    ))}
                                    <Menu.Divider />
                                    <Menu.Item
                                      color="red"
                                      leftSection={<IconTrash size={12} />}
                                      onClick={(e) => { e.stopPropagation(); deleteTask(task.id) }}
                                    >
                                      Delete
                                    </Menu.Item>
                                  </Menu.Dropdown>
                                </Menu>
                              </Group>
                              <Text size="sm" fw={600} mb={2} td={status === 'done' ? 'line-through' : undefined}>
                                {task.title}
                              </Text>
                              {task.description && (
                                <Text size="xs" c="dimmed" lineClamp={2} mb="xs">{task.description}</Text>
                              )}
                              <Group gap="xs" mt="xs">
                                {task.category && (
                                  <Badge size="xs" variant="light" color="roseGold">{task.category}</Badge>
                                )}
                                {task.dueDate && (
                                  <Badge size="xs" variant="light" color={isOverdue ? 'red' : 'gray'} leftSection={<IconCalendar size={8} />}>
                                    {new Date(task.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                  </Badge>
                                )}
                                {task.assignedTo && (
                                  <Badge size="xs" variant="light" color="blue" leftSection={<IconUser size={8} />}>
                                    {task.assignedTo.split(' ')[0]}
                                  </Badge>
                                )}
                              </Group>
                            </Paper>
                          )
                        })
                    )}
                  </Stack>
                </ScrollArea>
              </Card>
            )
          })}
        </SimpleGrid>
      )}

      {/* Table/List View (Monday-style grouped rows) */}
      {view === 'table' && (
        <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5' }}>
          {categories.length === 0 ? (
            <Text c="dimmed" ta="center" py="xl">No tasks match your filters</Text>
          ) : (
            <Stack gap="lg">
              {categories.map((category) => {
                const catTasks = filtered.filter((t) => t.category === category)
                const isCollapsed = collapsedGroups.has(category)
                const catDone = catTasks.filter((t) => t.status === 'done').length
                return (
                  <Box key={category}>
                    {/* Group Header */}
                    <Group
                      gap="sm"
                      mb="sm"
                      style={{ cursor: 'pointer' }}
                      onClick={() => toggleGroup(category)}
                    >
                      {isCollapsed ? <IconChevronRight size={16} color="#C9956C" /> : <IconChevronDown size={16} color="#C9956C" />}
                      <Text fw={700} size="sm" style={{ color: '#2D2926' }}>{category}</Text>
                      <Badge size="xs" variant="light" color="roseGold">{catTasks.length} tasks</Badge>
                      <Badge size="xs" variant="light" color="green">{catDone} done</Badge>
                      <Box style={{ flex: 1 }}>
                        <Progress
                          value={catTasks.length > 0 ? (catDone / catTasks.length) * 100 : 0}
                          color="#C9956C"
                          size="xs"
                          radius="xl"
                        />
                      </Box>
                    </Group>

                    {/* Tasks in group */}
                    {!isCollapsed && (
                      <Stack gap="xs" ml="md">
                        {catTasks
                          .sort((a, b) => {
                            const sOrder = { todo: 0, in_progress: 1, done: 2 }
                            const pOrder = { high: 0, medium: 1, low: 2 }
                            return sOrder[a.status] - sOrder[b.status] || pOrder[a.priority] - pOrder[b.priority]
                          })
                          .map((task) => (
                            <TaskRow key={task.id} task={task} />
                          ))}
                      </Stack>
                    )}
                  </Box>
                )
              })}
            </Stack>
          )}
        </Card>
      )}

      {/* Task Modal */}
      <Modal
        opened={taskModal}
        onClose={() => { setTaskModal(false); setEditingTask(null) }}
        title={
          <Text fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20 }}>
            {editingTask ? 'Edit Task' : 'New Task'}
          </Text>
        }
        radius="xl"
        size="lg"
      >
        <Stack gap="md">
          <TextInput
            label="Task Title"
            placeholder="e.g. Book wedding venue"
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            required
          />
          <Textarea
            label="Description"
            placeholder="Add details about this task..."
            value={newTask.description}
            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            minRows={2}
            autosize
          />
          <SimpleGrid cols={2}>
            <Select
              label="Status"
              data={Object.entries(STATUS_CONFIG).map(([k, v]) => ({ value: k, label: v.label }))}
              value={newTask.status}
              onChange={(v) => { if (v) setNewTask({ ...newTask, status: v as Task['status'] }) }}
            />
            <Select
              label="Priority"
              data={[
                { value: 'high', label: '🔴 High' },
                { value: 'medium', label: '🟡 Medium' },
                { value: 'low', label: '⚪ Low' },
              ]}
              value={newTask.priority}
              onChange={(v) => { if (v) setNewTask({ ...newTask, priority: v as Task['priority'] }) }}
            />
          </SimpleGrid>
          <SimpleGrid cols={2}>
            <Select
              label="Category"
              placeholder="Select category"
              data={CATEGORIES.map((c) => ({ value: c, label: c }))}
              value={newTask.category}
              onChange={(v) => setNewTask({ ...newTask, category: v || '' })}
              searchable
            />
            <TextInput
              label="Due Date"
              type="date"
              value={newTask.dueDate}
              onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
            />
          </SimpleGrid>
          <Select
            label="Assign To"
            placeholder="Select team member"
            data={members.map((m) => ({ value: m.name, label: `${m.name} (${m.role})` }))}
            value={newTask.assignedTo}
            onChange={(v) => setNewTask({ ...newTask, assignedTo: v || '' })}
            clearable
          />
          <Group justify="flex-end" mt="sm">
            <Button variant="subtle" color="gray" onClick={() => { setTaskModal(false); setEditingTask(null) }}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveTask}
              style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}
            >
              {editingTask ? 'Save Changes' : 'Create Task'}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  )
}
