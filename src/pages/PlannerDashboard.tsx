import { useNavigate } from 'react-router-dom'
import {
  Box, Button, Card, Group, SimpleGrid, Stack, Text, Title,
  Badge, ThemeIcon, Progress, Paper, Avatar, RingProgress,
  Divider,
} from '@mantine/core'
import {
  IconHeart, IconCalendarEvent, IconUsers, IconWallet,
  IconCheckbox, IconArrowRight, IconBuildingStore,
  IconClipboardCheck, IconClock, IconMapPin,
} from '@tabler/icons-react'
import { useWeddingStore } from '../store/useWeddingStore'

export default function PlannerDashboard() {
  const navigate = useNavigate()
  const { workspaces, activeWorkspaceId, switchWorkspace, currentUser } = useWeddingStore()

  const workspaceList = Object.entries(workspaces).map(([id, data]) => ({
    id,
    ...data,
    ws: data.workspace,
  }))

  // Aggregate stats across all workspaces
  const totalWeddings = workspaceList.length
  const totalGuests = workspaceList.reduce((s, w) => s + w.guests.length, 0)
  const totalBudget = workspaceList.reduce((s, w) => s + (w.ws?.totalBudget || 0), 0)
  const totalTasks = workspaceList.reduce((s, w) => s + w.tasks.length, 0)
  const completedTasks = workspaceList.reduce((s, w) => s + w.tasks.filter((t) => t.status === 'done').length, 0)
  const pendingApprovals = workspaceList.reduce((s, w) => s + w.approvals.filter((a) => a.status === 'pending').length, 0)
  const currency = '₹'
  const fmt = (n: number) => currency + n.toLocaleString('en-IN')

  const handleOpenWorkspace = (id: string) => {
    switchWorkspace(id)
    navigate('/dashboard')
  }

  return (
    <Box
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FDFAF7 0%, #f5ede4 50%, #ede0d4 100%)',
        padding: '24px',
      }}
    >
      <Box maw={1200} mx="auto">
        {/* Header */}
        <Group justify="space-between" mb="xl">
          <Box>
            <Group gap="xs" mb={4}>
              <IconHeart size={24} color="#C9956C" fill="#C9956C" />
              <Title order={2} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>
                WeddingOS
              </Title>
            </Group>
            <Text c="dimmed" size="sm">
              Welcome back, <strong>{currentUser?.name || 'Planner'}</strong> — you're managing {totalWeddings} wedding{totalWeddings !== 1 ? 's' : ''}
            </Text>
          </Box>
          <Group gap="sm">
            <Badge size="lg" color="green" variant="light" leftSection={<IconClipboardCheck size={12} />}>
              Planner Mode
            </Badge>
            <Button
              variant="subtle"
              color="gray"
              size="sm"
              onClick={() => {
                useWeddingStore.getState().logout()
                navigate('/login')
              }}
            >
              Sign Out
            </Button>
          </Group>
        </Group>

        {/* Aggregate Stats */}
        <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md" mb="xl">
          {[
            { label: 'Weddings', value: totalWeddings, icon: IconHeart, color: '#C9956C' },
            { label: 'Total Guests', value: totalGuests, icon: IconUsers, color: '#8B7355' },
            { label: 'Total Budget', value: fmt(totalBudget), icon: IconWallet, color: '#6B9E78' },
            { label: 'Pending Approvals', value: pendingApprovals, icon: IconClipboardCheck, color: pendingApprovals > 0 ? '#e03131' : '#6B9E78' },
          ].map((s) => (
            <Card key={s.label} radius="xl" p="lg" style={{ border: '1px solid #f0ebe5', background: 'white' }}>
              <ThemeIcon size={40} radius="md" style={{ background: `${s.color}18` }} mb="xs">
                <s.icon size={20} style={{ color: s.color }} />
              </ThemeIcon>
              <Text size="xl" fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", color: s.color }}>
                {s.value}
              </Text>
              <Text size="xs" c="dimmed">{s.label}</Text>
            </Card>
          ))}
        </SimpleGrid>

        {/* Task Progress */}
        <Card radius="xl" p="xl" mb="xl" style={{ border: '1px solid #f0ebe5', background: 'white' }}>
          <Group justify="space-between" mb="md">
            <Text fw={600} size="sm">Overall Task Progress</Text>
            <Badge size="sm" color="roseGold" variant="light">
              {completedTasks}/{totalTasks} tasks done
            </Badge>
          </Group>
          <Progress
            value={totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}
            color="#C9956C"
            size="lg"
            radius="xl"
            striped
            animated
          />
        </Card>

        {/* Wedding Cards */}
        <Title order={3} mb="md" style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>
          Your Weddings
        </Title>

        <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }} spacing="md">
          {workspaceList.map((w) => {
            const ws = w.ws
            if (!ws) return null

            const tasksDone = w.tasks.filter((t) => t.status === 'done').length
            const tasksTotal = w.tasks.length
            const taskPct = tasksTotal > 0 ? Math.round((tasksDone / tasksTotal) * 100) : 0
            const confirmedGuests = w.guests.filter((g) => g.rsvpStatus === 'confirmed').length
            const totalSpent = w.budgetCategories.reduce((s, c) => s + c.spent, 0)
            const budgetPct = ws.totalBudget > 0 ? Math.round((totalSpent / ws.totalBudget) * 100) : 0
            const pendingAppr = w.approvals.filter((a) => a.status === 'pending').length
            const isActive = w.id === activeWorkspaceId

            const daysUntil = ws.weddingDate
              ? Math.max(0, Math.ceil((new Date(ws.weddingDate).getTime() - Date.now()) / 86400000))
              : null

            return (
              <Card
                key={w.id}
                radius="xl"
                p={0}
                style={{
                  border: isActive ? '2px solid #C9956C' : '1px solid #f0ebe5',
                  background: 'white',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onClick={() => handleOpenWorkspace(w.id)}
              >
                {/* Card Header */}
                <Box
                  p="lg"
                  style={{
                    background: 'linear-gradient(135deg, rgba(201,149,108,0.12), rgba(232,213,196,0.15))',
                    borderBottom: '1px solid #f0ebe5',
                  }}
                >
                  <Group justify="space-between" mb="xs">
                    <Group gap="xs">
                      <IconHeart size={16} color="#C9956C" fill="#C9956C" />
                      <Text fw={700} size="md" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                        {ws.coupleName1} & {ws.coupleName2}
                      </Text>
                    </Group>
                    {daysUntil !== null && (
                      <Badge
                        size="sm"
                        color={daysUntil < 30 ? 'red' : daysUntil < 90 ? 'orange' : 'roseGold'}
                        variant="filled"
                      >
                        {daysUntil}d
                      </Badge>
                    )}
                  </Group>
                  <Group gap="md">
                    {ws.location && (
                      <Group gap={4}>
                        <IconMapPin size={12} color="#999" />
                        <Text size="xs" c="dimmed">{ws.location}</Text>
                      </Group>
                    )}
                    {ws.weddingDate && (
                      <Group gap={4}>
                        <IconCalendarEvent size={12} color="#999" />
                        <Text size="xs" c="dimmed">
                          {new Date(ws.weddingDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </Text>
                      </Group>
                    )}
                  </Group>
                </Box>

                {/* Card Body */}
                <Box p="lg">
                  {/* Quick Stats */}
                  <SimpleGrid cols={2} spacing="xs" mb="md">
                    <Paper p="xs" radius="sm" style={{ background: '#fdf8f4', textAlign: 'center' }}>
                      <Text size="xs" c="dimmed">Guests</Text>
                      <Text size="sm" fw={700}>{confirmedGuests}/{w.guests.length}</Text>
                    </Paper>
                    <Paper p="xs" radius="sm" style={{ background: '#fdf8f4', textAlign: 'center' }}>
                      <Text size="xs" c="dimmed">Budget</Text>
                      <Text size="sm" fw={700} c={budgetPct > 90 ? 'red' : undefined}>{budgetPct}%</Text>
                    </Paper>
                  </SimpleGrid>

                  {/* Task Progress */}
                  <Box mb="md">
                    <Group justify="space-between" mb={4}>
                      <Text size="xs" c="dimmed">Tasks</Text>
                      <Text size="xs" fw={500}>{tasksDone}/{tasksTotal}</Text>
                    </Group>
                    <Progress value={taskPct} color={taskPct === 100 ? 'green' : '#C9956C'} size="sm" radius="xl" />
                  </Box>

                  {/* Alerts */}
                  <Group gap="xs">
                    {pendingAppr > 0 && (
                      <Badge size="xs" color="orange" variant="light">
                        {pendingAppr} approval{pendingAppr > 1 ? 's' : ''}
                      </Badge>
                    )}
                    <Badge size="xs" color="blue" variant="light">
                      {w.vendors.filter((v) => v.isOnboarded).length} vendors
                    </Badge>
                    <Badge size="xs" color="green" variant="light">
                      {w.weddingEvents.length} events
                    </Badge>
                  </Group>
                </Box>

                {/* Card Footer */}
                <Box
                  p="sm"
                  style={{
                    borderTop: '1px solid #f0ebe5',
                    background: isActive ? 'rgba(201,149,108,0.04)' : 'transparent',
                  }}
                >
                  <Group justify="space-between">
                    <Text size="xs" c="dimmed">
                      {isActive ? '✓ Currently viewing' : 'Click to open'}
                    </Text>
                    <IconArrowRight size={14} color="#C9956C" />
                  </Group>
                </Box>
              </Card>
            )
          })}
        </SimpleGrid>

        {workspaceList.length === 0 && (
          <Card radius="xl" p="xl" style={{ border: '2px dashed rgba(201,149,108,0.4)', background: 'white', textAlign: 'center' }}>
            <Stack align="center" gap="md">
              <Text size="3rem">📋</Text>
              <Title order={3} style={{ fontFamily: "'Cormorant Garamond', serif" }}>No weddings assigned</Title>
              <Text c="dimmed" size="sm">Weddings will appear here when couples invite you as their planner.</Text>
            </Stack>
          </Card>
        )}

        {/* Footer */}
        <Text size="xs" c="dimmed" ta="center" mt="xl">
          WeddingOS Planner Dashboard · Made with ❤️
        </Text>
      </Box>
    </Box>
  )
}
