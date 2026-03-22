import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box, Button, Card, Group, Stack, Text, TextInput, Title,
  Badge, Avatar, ActionIcon, Divider, SimpleGrid, Paper, Select,
} from '@mantine/core'
import { IconPlus, IconTrash, IconLogout, IconHeart, IconEdit } from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'
import { useActiveWorkspace } from '../store/useWeddingStore'
import { signOut } from '../lib/authService'

export default function SettingsPage() {
  const navigate = useNavigate()
  const { workspace, members, currentUser, addMember, logout } = useActiveWorkspace()
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('planner')

  const handleInvite = () => {
    if (!inviteEmail) return
    addMember({ id: 'inv-' + Date.now(), name: inviteEmail.split('@')[0], email: inviteEmail, role: inviteRole as 'planner' | 'family', status: 'invited' })
    notifications.show({ title: 'Invite sent!', message: `Invitation sent to ${inviteEmail}`, color: 'green' })
    setInviteEmail('')
  }

  const roleColors: Record<string, string> = { couple: 'roseGold', planner: 'green', vendor: 'blue', family: 'orange' }

  return (
    <Box pb="xl">
      <Group justify="space-between" mb="xl">
        <Box>
          <Title order={2} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>Settings</Title>
          <Text c="dimmed" size="sm">Manage your workspace and team</Text>
        </Box>
      </Group>

      {/* Workspace Info */}
      {workspace && (
        <Card radius="xl" p="xl" mb="md" style={{ border: '1px solid #f0ebe5' }}>
          <Group justify="space-between" mb="md">
            <Title order={4} style={{ fontFamily: "'Cormorant Garamond', serif" }}>Workspace Details</Title>
            <Badge color="roseGold" variant="light" leftSection={<IconHeart size={12} fill="#C9956C" />}>Active</Badge>
          </Group>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            {[
              { label: 'Couple', value: `${workspace.coupleName1} & ${workspace.coupleName2}` },
              { label: 'Wedding Date', value: workspace.weddingDate ? new Date(workspace.weddingDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Not set' },
              { label: 'Venue', value: workspace.venue || 'Not set' },
              { label: 'Location', value: workspace.location || 'Not set' },
              { label: 'Guest Count', value: workspace.guestCount.toString() },
              { label: 'Total Budget', value: `${workspace.currency}${workspace.totalBudget.toLocaleString('en-IN')}` },
            ].map((item) => (
              <Paper key={item.label} p="sm" radius="md" style={{ background: '#fdf8f4' }}>
                <Text size="xs" c="dimmed">{item.label}</Text>
                <Text size="sm" fw={500}>{item.value}</Text>
              </Paper>
            ))}
          </SimpleGrid>
          {workspace.priorities.length > 0 && (
            <Box mt="md">
              <Text size="xs" c="dimmed" mb="xs">Priorities</Text>
              <Group gap="xs">
                {workspace.priorities.map((p) => (
                  <Badge key={p} size="sm" color="roseGold" variant="light">{p}</Badge>
                ))}
              </Group>
            </Box>
          )}
        </Card>
      )}

      {/* Team Members */}
      <Card radius="xl" p="xl" mb="md" style={{ border: '1px solid #f0ebe5' }}>
        <Title order={4} mb="lg" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Team Members</Title>
        <Stack gap="sm" mb="lg">
          {members.map((m) => (
            <Paper key={m.id} p="sm" radius="md" style={{ border: '1px solid #f0ebe5' }}>
              <Group justify="space-between">
                <Group gap="sm">
                  <Avatar size="sm" radius="xl" color="roseGold">{m.name.charAt(0)}</Avatar>
                  <Box>
                    <Text size="sm" fw={500}>{m.name}</Text>
                    <Text size="xs" c="dimmed">{m.email}</Text>
                  </Box>
                </Group>
                <Group gap="xs">
                  <Badge size="xs" color={roleColors[m.role] || 'gray'} variant="light" tt="capitalize">{m.role}</Badge>
                  <Badge size="xs" color={m.status === 'active' ? 'green' : 'orange'} variant="light">{m.status}</Badge>
                </Group>
              </Group>
            </Paper>
          ))}
        </Stack>
        <Divider mb="md" />
        <Text size="sm" fw={500} mb="sm">Invite Someone</Text>
        <Group gap="sm">
          <TextInput placeholder="email@example.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} style={{ flex: 1 }} radius="md" />
          <Select data={[{ value: 'planner', label: 'Planner' }, { value: 'family', label: 'Family' }, { value: 'vendor', label: 'Vendor' }]} value={inviteRole} onChange={(v) => setInviteRole(v || 'planner')} style={{ width: 130 }} radius="md" />
          <Button leftSection={<IconPlus size={16} />} onClick={handleInvite} style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}>Invite</Button>
        </Group>
      </Card>

      {/* Account */}
      <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5' }}>
        <Title order={4} mb="lg" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Account</Title>
        {currentUser && (
          <Paper p="md" radius="md" mb="md" style={{ background: '#fdf8f4' }}>
            <Group gap="sm">
              <Avatar size="md" radius="xl" style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)' }}>{currentUser.name.charAt(0)}</Avatar>
              <Box>
                <Text fw={600}>{currentUser.name}</Text>
                <Text size="xs" c="dimmed">{currentUser.email}</Text>
                <Badge size="xs" color="roseGold" variant="light" mt={4} tt="capitalize">{currentUser.role}</Badge>
              </Box>
            </Group>
          </Paper>
        )}
        <Button
          variant="light"
          color="red"
          leftSection={<IconLogout size={16} />}
          onClick={() => { signOut(); logout(); navigate('/login') }}
        >
          Sign Out
        </Button>
      </Card>
    </Box>
  )
}
