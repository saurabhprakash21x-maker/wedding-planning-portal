import { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  AppShell as MantineAppShell,
  Burger,
  Group,
  NavLink,
  Text,
  Avatar,
  Badge,
  ActionIcon,
  Menu,
  Indicator,
  ScrollArea,
  Divider,
  Box,
  Stack,
  rem,
} from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import {
  IconLayoutDashboard,
  IconWallet,
  IconCheckbox,
  IconUsers,
  IconBuildingStore,
  IconMessages,
  IconCalendarEvent,
  IconClipboardCheck,
  IconSettings,
  IconBell,
  IconLogout,
  IconHeart,
  IconChevronRight,
  IconConfetti,
  IconGift,
  IconTarget,
  IconSelector,
} from '@tabler/icons-react'
import { useWeddingStore, useActiveWorkspace } from '../../store/useWeddingStore'
import { signOut } from '../../lib/authService'

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: IconLayoutDashboard },
  { path: '/events', label: 'Events', icon: IconConfetti },
  { path: '/gameday', label: 'Game Day', icon: IconTarget },
  { path: '/budget', label: 'Budget Planner', icon: IconWallet },
  { path: '/tasks', label: 'Tasks', icon: IconCheckbox },
  { path: '/guests', label: 'Guest List', icon: IconUsers },
  { path: '/shagun', label: 'Shagun & Gifts', icon: IconGift },
  { path: '/vendors', label: 'Vendors', icon: IconBuildingStore },
  { path: '/messages', label: 'Messages', icon: IconMessages },
  { path: '/timeline', label: 'Timeline', icon: IconCalendarEvent },
  { path: '/approvals', label: 'Approvals', icon: IconClipboardCheck },
  { path: '/settings', label: 'Settings', icon: IconSettings },
]

export default function AppShell() {
  const [opened, { toggle }] = useDisclosure()
  const navigate = useNavigate()
  const location = useLocation()
  const { workspace, currentUser, notifications, logout, markAllNotificationsRead, workspaces, activeWorkspaceId, switchWorkspace } = useActiveWorkspace()
  const [notifOpened, setNotifOpened] = useState(false)

  const unreadCount = notifications.filter((n) => !n.isRead).length
  const pendingApprovals = useWeddingStore((s) => {
    const wsId = s.activeWorkspaceId
    if (!wsId) return 0
    const ws = s.workspaces[wsId]
    return ws ? ws.approvals.filter((a: any) => a.status === 'pending').length : 0
  })
  const unreadMessages = useWeddingStore((s) => {
    const wsId = s.activeWorkspaceId
    if (!wsId) return 0
    const ws = s.workspaces[wsId]
    return ws ? ws.messageThreads.reduce((acc: number, t: any) => acc + t.unreadCount, 0) : 0
  })

  const getBadge = (path: string) => {
    if (path === '/approvals' && pendingApprovals > 0) return pendingApprovals
    if (path === '/messages' && unreadMessages > 0) return unreadMessages
    return null
  }

  const handleLogout = () => {
    signOut()
    logout()
    navigate('/login')
  }

  return (
    <MantineAppShell
      header={{ height: 64 }}
      navbar={{ width: 260, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
      styles={{
        main: { background: '#FDFAF7', minHeight: '100vh' },
        navbar: { background: '#fff', borderRight: '1px solid #f0ebe5' },
        header: { background: '#fff', borderBottom: '1px solid #f0ebe5' },
      }}
    >
      {/* Header */}
      <MantineAppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <Group gap="xs">
              <IconHeart size={24} color="#C9956C" fill="#C9956C" />
              <Text
                fw={700}
                size="xl"
                style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926', letterSpacing: '-0.5px' }}
              >
                WeddingOS
              </Text>
            </Group>
          </Group>

          <Group gap="sm">
            {/* Notifications */}
            <Menu
              opened={notifOpened}
              onChange={setNotifOpened}
              width={340}
              position="bottom-end"
              shadow="lg"
              radius="lg"
            >
              <Menu.Target>
                <Indicator
                  label={unreadCount}
                  size={18}
                  disabled={unreadCount === 0}
                  color="red"
                  processing={unreadCount > 0}
                >
                  <ActionIcon variant="subtle" color="gray" size="lg" radius="md">
                    <IconBell size={20} />
                  </ActionIcon>
                </Indicator>
              </Menu.Target>
              <Menu.Dropdown>
                <Group px="md" py="sm" justify="space-between">
                  <Text fw={600} size="sm">Notifications</Text>
                  {unreadCount > 0 && (
                    <Text
                      size="xs"
                      c="roseGold"
                      style={{ cursor: 'pointer' }}
                      onClick={markAllNotificationsRead}
                    >
                      Mark all read
                    </Text>
                  )}
                </Group>
                <Divider />
                <ScrollArea h={300}>
                  {notifications.length === 0 ? (
                    <Text c="dimmed" size="sm" ta="center" py="xl">No notifications</Text>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <Menu.Item
                        key={n.id}
                        style={{ background: n.isRead ? 'transparent' : 'rgba(201,149,108,0.06)' }}
                        onClick={() => {
                          const state = useWeddingStore.getState()
                          const wsId = state.activeWorkspaceId
                          if (wsId) {
                            const ws = state.workspaces[wsId]
                            if (ws) {
                              const updated = ws.notifications.map((notif: any) => notif.id === n.id ? { ...notif, isRead: true } : notif)
                              useWeddingStore.setState((s) => ({
                                workspaces: { ...s.workspaces, [wsId]: { ...s.workspaces[wsId], notifications: updated } }
                              }))
                            }
                          }
                          if (n.link) navigate(n.link)
                        }}
                      >
                        <Group gap="xs" wrap="nowrap">
                          <Box
                            w={8}
                            h={8}
                            style={{
                              borderRadius: '50%',
                              background: n.isRead ? 'transparent' : '#C9956C',
                              flexShrink: 0,
                            }}
                          />
                          <Box>
                            <Text size="sm" fw={n.isRead ? 400 : 600}>{n.title}</Text>
                            <Text size="xs" c="dimmed" lineClamp={2}>{n.message}</Text>
                          </Box>
                        </Group>
                      </Menu.Item>
                    ))
                  )}
                </ScrollArea>
              </Menu.Dropdown>
            </Menu>

            {/* User Menu */}
            <Menu width={200} position="bottom-end" shadow="md" radius="md">
              <Menu.Target>
                <Group gap="xs" style={{ cursor: 'pointer' }}>
                  <Avatar
                    size="sm"
                    radius="xl"
                    color="roseGold"
                    style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)' }}
                  >
                    {currentUser?.name?.charAt(0) || 'U'}
                  </Avatar>
                  <Box visibleFrom="sm">
                    <Text size="sm" fw={500} lh={1.2}>{currentUser?.name || 'User'}</Text>
                    <Text size="xs" c="dimmed" tt="capitalize">{currentUser?.role || 'couple'}</Text>
                  </Box>
                </Group>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item leftSection={<IconSettings size={16} />} onClick={() => navigate('/settings')}>
                  Settings
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item leftSection={<IconLogout size={16} />} color="red" onClick={handleLogout}>
                  Sign Out
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </MantineAppShell.Header>

      {/* Sidebar */}
      <MantineAppShell.Navbar p="md">
        {/* Workspace Switcher */}
        {Object.keys(workspaces).length > 1 ? (
          <Menu width={230} position="bottom-start" shadow="md" radius="lg">
            <Menu.Target>
              <Box
                mb="md"
                p="md"
                style={{
                  background: 'linear-gradient(135deg, rgba(201,149,108,0.12), rgba(232,213,196,0.15))',
                  borderRadius: 12,
                  border: '1px solid rgba(201,149,108,0.2)',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                <Group justify="space-between" wrap="nowrap">
                  <Box style={{ flex: 1, minWidth: 0 }}>
                    <Group gap="xs" mb={4}>
                      <IconHeart size={14} color="#C9956C" fill="#C9956C" />
                      <Text size="sm" fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }} truncate>
                        {workspace ? `${workspace.coupleName1} & ${workspace.coupleName2}` : 'Select Workspace'}
                      </Text>
                    </Group>
                    {workspace && <Text size="xs" c="dimmed" truncate>{workspace.location}</Text>}
                    {workspace?.weddingDate && (
                      <Badge size="xs" color="roseGold" variant="light" mt={6} radius="sm">
                        {new Date(workspace.weddingDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </Badge>
                    )}
                  </Box>
                  <IconSelector size={16} color="#C9956C" style={{ flexShrink: 0 }} />
                </Group>
              </Box>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Label>Switch Workspace</Menu.Label>
              {Object.entries(workspaces).map(([id, wsData]) => {
                const ws = wsData.workspace
                const isActive = id === activeWorkspaceId
                return (
                  <Menu.Item
                    key={id}
                    onClick={() => switchWorkspace(id)}
                    style={{
                      background: isActive ? 'rgba(201,149,108,0.08)' : 'transparent',
                      borderLeft: isActive ? '3px solid #C9956C' : '3px solid transparent',
                    }}
                  >
                    <Group gap="xs" wrap="nowrap">
                      <IconHeart size={12} color={isActive ? '#C9956C' : '#ccc'} fill={isActive ? '#C9956C' : 'none'} />
                      <Box style={{ flex: 1, minWidth: 0 }}>
                        <Text size="sm" fw={isActive ? 600 : 400} truncate>
                          {ws ? `${ws.coupleName1} & ${ws.coupleName2}` : 'Untitled'}
                        </Text>
                        <Text size="xs" c="dimmed" truncate>
                          {ws?.location || 'No location'}
                        </Text>
                      </Box>
                      {isActive && <Badge size="xs" color="roseGold" variant="filled">Active</Badge>}
                    </Group>
                  </Menu.Item>
                )
              })}
            </Menu.Dropdown>
          </Menu>
        ) : workspace ? (
          <Box
            mb="md"
            p="md"
            style={{
              background: 'linear-gradient(135deg, rgba(201,149,108,0.12), rgba(232,213,196,0.15))',
              borderRadius: 12,
              border: '1px solid rgba(201,149,108,0.2)',
            }}
          >
            <Group gap="xs" mb={4}>
              <IconHeart size={14} color="#C9956C" fill="#C9956C" />
              <Text size="sm" fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>
                {workspace.coupleName1} & {workspace.coupleName2}
              </Text>
            </Group>
            <Text size="xs" c="dimmed">{workspace.location}</Text>
            {workspace.weddingDate && (
              <Badge size="xs" color="roseGold" variant="light" mt={6} radius="sm">
                {new Date(workspace.weddingDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </Badge>
            )}
          </Box>
        ) : null}

        <ScrollArea flex={1} scrollbarSize={4}>
          <Stack gap={2}>
            {navItems.map((item) => {
              const badge = getBadge(item.path)
              const isActive = location.pathname === item.path
              return (
                <NavLink
                  key={item.path}
                  label={
                    <Group justify="space-between" wrap="nowrap">
                      <Text size="sm" fw={isActive ? 600 : 400}>{item.label}</Text>
                      {badge && (
                        <Badge size="xs" color="roseGold" variant="filled" circle>
                          {badge}
                        </Badge>
                      )}
                    </Group>
                  }
                  leftSection={<item.icon size={18} stroke={isActive ? 2 : 1.5} />}
                  rightSection={isActive ? <IconChevronRight size={14} /> : null}
                  active={isActive}
                  onClick={() => navigate(item.path)}
                  style={{ borderRadius: 10, marginBottom: 2 }}
                  color="roseGold"
                />
              )
            })}
          </Stack>
        </ScrollArea>

        <Divider my="sm" />
        <Text size="xs" c="dimmed" ta="center">
          WeddingOS v1.0 · Made with ❤️
        </Text>
      </MantineAppShell.Navbar>

      {/* Main Content */}
      <MantineAppShell.Main>
        <Box maw={1400} mx="auto">
          <Outlet />
        </Box>
      </MantineAppShell.Main>
    </MantineAppShell>
  )
}
