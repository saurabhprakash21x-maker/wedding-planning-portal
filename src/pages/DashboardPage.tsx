import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box, Button, Card, Grid, Group, Paper, Progress, RingProgress,
  SimpleGrid, Stack, Text, Title, Badge, Avatar, ThemeIcon,
  Timeline, Divider,
} from '@mantine/core'
import {
  IconHeart, IconWallet, IconCheckbox, IconUsers, IconBuildingStore,
  IconCalendarEvent, IconClipboardCheck, IconArrowRight, IconTrendingUp,
  IconAlertTriangle, IconCircleCheck, IconClock,
} from '@tabler/icons-react'
import { useActiveWorkspace } from '../store/useWeddingStore'

function CountdownCard({ weddingDate }: { weddingDate: string | null }) {
  const days = useMemo(() => {
    if (!weddingDate) return null
    const diff = new Date(weddingDate).getTime() - Date.now()
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  }, [weddingDate])

  if (!weddingDate) return null

  return (
    <Card
      style={{
        background: 'linear-gradient(135deg, #C9956C 0%, #8B7355 100%)',
        color: 'white',
        overflow: 'hidden',
        position: 'relative',
      }}
      radius="xl"
      p="xl"
    >
      <Box
        style={{
          position: 'absolute', top: -20, right: -20,
          width: 120, height: 120, borderRadius: '50%',
          background: 'rgba(255,255,255,0.08)',
        }}
      />
      <Box
        style={{
          position: 'absolute', bottom: -30, right: 40,
          width: 80, height: 80, borderRadius: '50%',
          background: 'rgba(255,255,255,0.06)',
        }}
      />
      <Group gap="xs" mb="xs">
        <IconHeart size={18} fill="white" />
        <Text size="sm" style={{ color: 'rgba(255,255,255,0.85)' }}>Wedding Countdown</Text>
      </Group>
      <Text
        style={{
          fontSize: 56, fontWeight: 700, lineHeight: 1,
          fontFamily: "'Cormorant Garamond', serif",
          color: 'white',
        }}
      >
        {days}
      </Text>
      <Text size="lg" style={{ color: 'rgba(255,255,255,0.9)' }}>days to go</Text>
      <Text size="xs" mt="xs" style={{ color: 'rgba(255,255,255,0.7)' }}>
        {new Date(weddingDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      </Text>
    </Card>
  )
}

function StatCard({
  icon: Icon, label, value, sub, color, onClick,
}: {
  icon: React.ElementType; label: string; value: string | number; sub?: string; color: string; onClick?: () => void
}) {
  return (
    <Card
      radius="xl"
      p="lg"
      style={{ cursor: onClick ? 'pointer' : 'default', border: '1px solid #f0ebe5' }}
      onClick={onClick}
    >
      <Group justify="space-between" mb="sm">
        <ThemeIcon size={40} radius="md" style={{ background: `${color}18` }}>
          <Icon size={20} style={{ color }} />
        </ThemeIcon>
        {onClick && <IconArrowRight size={16} color="#aaa" />}
      </Group>
      <Text size="xl" fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>
        {value}
      </Text>
      <Text size="sm" c="dimmed">{label}</Text>
      {sub && <Text size="xs" c="dimmed" mt={2}>{sub}</Text>}
    </Card>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const {
    workspace, tasks, guests, budgetCategories, vendors,
    approvals, timelineEvents, notifications,
  } = useActiveWorkspace()

  const totalBudget = workspace?.totalBudget || 0
  const totalSpent = budgetCategories.reduce((s, c) => s + c.spent, 0)
  const budgetPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0

  const tasksDone = tasks.filter((t) => t.status === 'done').length
  const tasksTotal = tasks.length
  const taskPct = tasksTotal > 0 ? Math.round((tasksDone / tasksTotal) * 100) : 0

  const confirmedGuests = guests.filter((g) => g.rsvpStatus === 'confirmed').length
  const onboardedVendors = vendors.filter((v) => v.isOnboarded).length
  const pendingApprovals = approvals.filter((a) => a.status === 'pending').length

  const upcomingTasks = tasks
    .filter((t) => t.status !== 'done')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 4)

  const recentNotifications = notifications.filter((n) => !n.isRead).slice(0, 3)

  const fmt = (n: number) =>
    workspace?.currency + n.toLocaleString('en-IN')

  return (
    <Box pb="xl">
      {/* Header */}
      <Box mb="xl">
        <Group justify="space-between" align="flex-start">
          <Box>
            <Title
              order={2}
              style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926', fontSize: '2rem' }}
            >
              {workspace ? `${workspace.coupleName1} & ${workspace.coupleName2}'s Wedding` : 'Your Wedding Dashboard'}
            </Title>
            <Text c="dimmed" size="sm" mt={4}>
              {workspace?.venue && `${workspace.venue} · `}{workspace?.location}
            </Text>
          </Box>
          <Badge
            size="lg"
            color="roseGold"
            variant="light"
            radius="md"
            leftSection={<IconHeart size={12} fill="#C9956C" />}
          >
            {workspace?.guestCount || 0} Guests
          </Badge>
        </Group>
      </Box>

      <Grid gutter="md">
        {/* Left Column */}
        <Grid.Col span={{ base: 12, md: 8 }}>
          {/* Stats Row */}
          <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md" mb="md">
            <StatCard
              icon={IconWallet}
              label="Budget Used"
              value={`${budgetPct}%`}
              sub={`${fmt(totalSpent)} of ${fmt(totalBudget)}`}
              color="#C9956C"
              onClick={() => navigate('/budget')}
            />
            <StatCard
              icon={IconCheckbox}
              label="Tasks Done"
              value={`${tasksDone}/${tasksTotal}`}
              sub={`${taskPct}% complete`}
              color="#6B9E78"
              onClick={() => navigate('/tasks')}
            />
            <StatCard
              icon={IconUsers}
              label="Guests Confirmed"
              value={confirmedGuests}
              sub={`of ${guests.length} invited`}
              color="#8B7355"
              onClick={() => navigate('/guests')}
            />
            <StatCard
              icon={IconBuildingStore}
              label="Vendors Booked"
              value={onboardedVendors}
              sub={`${vendors.filter((v) => v.isShortlisted).length} shortlisted`}
              color="#d09468"
              onClick={() => navigate('/vendors')}
            />
          </SimpleGrid>

          {/* Budget Overview */}
          <Card radius="xl" p="xl" mb="md" style={{ border: '1px solid #f0ebe5' }}>
            <Group justify="space-between" mb="md">
              <Box>
                <Title order={4} style={{ fontFamily: "'Cormorant Garamond', serif" }}>Budget Overview</Title>
                <Text size="xs" c="dimmed">Spending across categories</Text>
              </Box>
              <Button
                variant="subtle"
                color="roseGold"
                size="xs"
                rightSection={<IconArrowRight size={14} />}
                onClick={() => navigate('/budget')}
              >
                View All
              </Button>
            </Group>
            <Stack gap="sm">
              {budgetCategories.slice(0, 5).map((cat) => {
                const pct = cat.allocated > 0 ? Math.min(100, Math.round((cat.spent / cat.allocated) * 100)) : 0
                return (
                  <Box key={cat.id}>
                    <Group justify="space-between" mb={4}>
                      <Group gap="xs">
                        <Text size="sm">{cat.icon}</Text>
                        <Text size="sm" fw={500}>{cat.name}</Text>
                      </Group>
                      <Group gap="xs">
                        <Text size="xs" c="dimmed">{fmt(cat.spent)} / {fmt(cat.allocated)}</Text>
                        <Badge size="xs" color={pct > 90 ? 'red' : pct > 70 ? 'orange' : 'green'} variant="light">
                          {pct}%
                        </Badge>
                      </Group>
                    </Group>
                    <Progress
                      value={pct}
                      color={pct > 90 ? 'red' : pct > 70 ? 'orange' : 'roseGold'}
                      size="sm"
                      radius="xl"
                    />
                  </Box>
                )
              })}
            </Stack>
          </Card>

          {/* Upcoming Tasks */}
          <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5' }}>
            <Group justify="space-between" mb="md">
              <Box>
                <Title order={4} style={{ fontFamily: "'Cormorant Garamond', serif" }}>Upcoming Tasks</Title>
                <Text size="xs" c="dimmed">What needs attention</Text>
              </Box>
              <Button
                variant="subtle"
                color="roseGold"
                size="xs"
                rightSection={<IconArrowRight size={14} />}
                onClick={() => navigate('/tasks')}
              >
                View All
              </Button>
            </Group>
            <Stack gap="sm">
              {upcomingTasks.length === 0 ? (
                <Text c="dimmed" size="sm" ta="center" py="md">🎉 All tasks are done!</Text>
              ) : (
                upcomingTasks.map((task) => {
                  const daysLeft = Math.ceil(
                    (new Date(task.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                  )
                  return (
                    <Paper
                      key={task.id}
                      p="sm"
                      radius="md"
                      style={{ border: '1px solid #f0ebe5', cursor: 'pointer' }}
                      onClick={() => navigate('/tasks')}
                    >
                      <Group justify="space-between" wrap="nowrap">
                        <Group gap="sm" wrap="nowrap">
                          <ThemeIcon
                            size={32}
                            radius="md"
                            color={task.status === 'in_progress' ? 'blue' : 'gray'}
                            variant="light"
                          >
                            {task.status === 'in_progress' ? <IconClock size={16} /> : <IconCheckbox size={16} />}
                          </ThemeIcon>
                          <Box>
                            <Text size="sm" fw={500} lineClamp={1}>{task.title}</Text>
                            <Text size="xs" c="dimmed">{task.category}</Text>
                          </Box>
                        </Group>
                        <Stack gap={2} align="flex-end">
                          <Badge
                            size="xs"
                            color={task.priority === 'high' ? 'red' : task.priority === 'medium' ? 'orange' : 'gray'}
                            variant="light"
                          >
                            {task.priority}
                          </Badge>
                          <Text size="xs" c={daysLeft < 30 ? 'red' : 'dimmed'}>
                            {daysLeft > 0 ? `${daysLeft}d left` : 'Overdue'}
                          </Text>
                        </Stack>
                      </Group>
                    </Paper>
                  )
                })
              )}
            </Stack>
          </Card>
        </Grid.Col>

        {/* Right Column */}
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Stack gap="md">
            {/* Countdown */}
            <CountdownCard weddingDate={workspace?.weddingDate || null} />

            {/* Task Progress Ring */}
            <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5' }}>
              <Title order={4} mb="md" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Planning Progress
              </Title>
              <Group justify="center" mb="md">
                <RingProgress
                  size={120}
                  thickness={12}
                  roundCaps
                  sections={[{ value: taskPct, color: '#C9956C' }]}
                  label={
                    <Text ta="center" fw={700} size="lg" style={{ color: '#C9956C' }}>
                      {taskPct}%
                    </Text>
                  }
                />
              </Group>
              <SimpleGrid cols={2} spacing="xs">
                <Paper p="xs" radius="md" style={{ background: '#f9f5f1', textAlign: 'center' }}>
                  <Text fw={700} size="lg" c="green">{tasksDone}</Text>
                  <Text size="xs" c="dimmed">Done</Text>
                </Paper>
                <Paper p="xs" radius="md" style={{ background: '#f9f5f1', textAlign: 'center' }}>
                  <Text fw={700} size="lg" c="orange">{tasksTotal - tasksDone}</Text>
                  <Text size="xs" c="dimmed">Pending</Text>
                </Paper>
              </SimpleGrid>
            </Card>

            {/* Pending Approvals */}
            {pendingApprovals > 0 && (
              <Card
                radius="xl"
                p="lg"
                style={{
                  border: '1px solid rgba(255,165,0,0.3)',
                  background: 'rgba(255,165,0,0.04)',
                  cursor: 'pointer',
                }}
                onClick={() => navigate('/approvals')}
              >
                <Group gap="sm">
                  <ThemeIcon size={40} radius="md" color="orange" variant="light">
                    <IconClipboardCheck size={20} />
                  </ThemeIcon>
                  <Box>
                    <Text fw={600} size="sm">{pendingApprovals} Pending Approval{pendingApprovals > 1 ? 's' : ''}</Text>
                    <Text size="xs" c="dimmed">Decisions awaiting your review</Text>
                  </Box>
                  <IconArrowRight size={16} color="#aaa" style={{ marginLeft: 'auto' }} />
                </Group>
              </Card>
            )}

            {/* Alerts */}
            {recentNotifications.length > 0 && (
              <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5' }}>
                <Title order={4} mb="md" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  Recent Alerts
                </Title>
                <Stack gap="sm">
                  {recentNotifications.map((n) => (
                    <Paper
                      key={n.id}
                      p="sm"
                      radius="md"
                      style={{
                        border: `1px solid ${n.type === 'warning' ? 'rgba(255,165,0,0.3)' : 'rgba(201,149,108,0.2)'}`,
                        background: n.type === 'warning' ? 'rgba(255,165,0,0.04)' : 'rgba(201,149,108,0.04)',
                        cursor: n.link ? 'pointer' : 'default',
                      }}
                      onClick={() => n.link && navigate(n.link)}
                    >
                      <Group gap="xs" wrap="nowrap">
                        {n.type === 'warning' ? (
                          <IconAlertTriangle size={16} color="orange" />
                        ) : n.type === 'success' ? (
                          <IconCircleCheck size={16} color="green" />
                        ) : (
                          <IconCalendarEvent size={16} color="#C9956C" />
                        )}
                        <Box>
                          <Text size="xs" fw={600}>{n.title}</Text>
                          <Text size="xs" c="dimmed" lineClamp={2}>{n.message}</Text>
                        </Box>
                      </Group>
                    </Paper>
                  ))}
                </Stack>
              </Card>
            )}

            {/* Quick Actions */}
            <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5' }}>
              <Title order={4} mb="md" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Quick Actions
              </Title>
              <Stack gap="xs">
                {[
                  { label: 'Add a Guest', icon: IconUsers, path: '/guests', color: '#8B7355' },
                  { label: 'Browse Vendors', icon: IconBuildingStore, path: '/vendors', color: '#d09468' },
                  { label: 'View Timeline', icon: IconCalendarEvent, path: '/timeline', color: '#6B9E78' },
                  { label: 'Send Message', icon: IconClipboardCheck, path: '/messages', color: '#C9956C' },
                ].map((action) => (
                  <Button
                    key={action.label}
                    variant="subtle"
                    leftSection={<action.icon size={16} style={{ color: action.color }} />}
                    rightSection={<IconArrowRight size={14} />}
                    justify="space-between"
                    fullWidth
                    size="sm"
                    color="gray"
                    radius="md"
                    onClick={() => navigate(action.path)}
                    style={{ fontWeight: 400 }}
                  >
                    {action.label}
                  </Button>
                ))}
              </Stack>
            </Card>
          </Stack>
        </Grid.Col>
      </Grid>
    </Box>
  )
}
