import {
  Box, Badge, Card, Group, Paper, Stack, Text, Title, ThemeIcon, SimpleGrid,
} from '@mantine/core'
import { IconCalendarEvent, IconCheck, IconClock, IconHeart, IconStar } from '@tabler/icons-react'
import { useActiveWorkspace } from '../store/useWeddingStore'

const categoryColors: Record<string, string> = {
  milestone: '#C9956C', ceremony: '#8B7355', reception: '#6B9E78',
  vendor: '#d09468', task: '#98c4a5',
}
const categoryIcons: Record<string, string> = {
  milestone: '🏆', ceremony: '💍', reception: '🥂', vendor: '🏪', task: '✅',
}

export default function TimelinePage() {
  const { timelineEvents, workspace } = useActiveWorkspace()

  const sorted = [...timelineEvents].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  const grouped = sorted.reduce<Record<string, typeof timelineEvents>>((acc, event) => {
    const month = new Date(event.date).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    if (!acc[month]) acc[month] = []
    acc[month].push(event)
    return acc
  }, {})

  const weddingDate = workspace?.weddingDate ? new Date(workspace.weddingDate) : null

  return (
    <Box pb="xl">
      <Group justify="space-between" mb="xl">
        <Box>
          <Title order={2} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>Wedding Timeline</Title>
          <Text c="dimmed" size="sm">Your complete wedding schedule and milestones</Text>
        </Box>
        {weddingDate && (
          <Badge size="lg" color="roseGold" variant="light" leftSection={<IconHeart size={12} fill="#C9956C" />}>
            {weddingDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </Badge>
        )}
      </Group>

      {/* Legend */}
      <Card radius="xl" p="md" mb="xl" style={{ border: '1px solid #f0ebe5' }}>
        <Group gap="lg" wrap="wrap">
          {Object.entries(categoryColors).map(([cat, color]) => (
            <Group key={cat} gap="xs">
              <Box w={12} h={12} style={{ borderRadius: 3, background: color }} />
              <Text size="xs" tt="capitalize" c="dimmed">{cat}</Text>
            </Group>
          ))}
        </Group>
      </Card>

      {/* Timeline */}
      <Stack gap="xl">
        {Object.entries(grouped).map(([month, events]) => (
          <Box key={month}>
            <Group gap="sm" mb="md">
              <Box style={{ width: 3, height: 24, background: '#C9956C', borderRadius: 2 }} />
              <Text fw={700} size="lg" style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>
                {month}
              </Text>
            </Group>
            <Stack gap="sm" pl="md">
              {events.map((event) => {
                const color = categoryColors[event.category] || '#C9956C'
                const isCompleted = event.status === 'completed'
                const isWeddingDay = workspace?.weddingDate && event.date === workspace.weddingDate && event.category === 'ceremony'
                return (
                  <Paper
                    key={event.id}
                    p="md"
                    radius="lg"
                    style={{
                      border: `1px solid ${isWeddingDay ? '#C9956C' : '#f0ebe5'}`,
                      background: isWeddingDay
                        ? 'linear-gradient(135deg, rgba(201,149,108,0.08), rgba(232,213,196,0.12))'
                        : isCompleted ? 'rgba(107,158,120,0.04)' : 'white',
                      opacity: isCompleted ? 0.85 : 1,
                      position: 'relative',
                      paddingLeft: 20,
                    }}
                  >
                    {/* Left color bar */}
                    <Box
                      style={{
                        position: 'absolute', left: 0, top: 0, bottom: 0,
                        width: 4, background: color, borderRadius: '8px 0 0 8px',
                      }}
                    />
                    <Group justify="space-between" wrap="nowrap">
                      <Group gap="sm" wrap="nowrap">
                        <Text size="xl">{categoryIcons[event.category] || '📅'}</Text>
                        <Box>
                          <Group gap="xs" mb={2}>
                            <Text fw={600} size="sm">{event.title}</Text>
                            {isWeddingDay && <Badge size="xs" color="roseGold" variant="filled">The Big Day!</Badge>}
                          </Group>
                          <Text size="xs" c="dimmed">{event.description}</Text>
                          <Group gap="xs" mt={4}>
                            <Text size="xs" c="dimmed">
                              {new Date(event.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                              {event.time && ` · ${event.time}`}
                            </Text>
                          </Group>
                        </Box>
                      </Group>
                      <Badge
                        size="sm"
                        color={isCompleted ? 'green' : event.status === 'in_progress' ? 'blue' : 'gray'}
                        variant="light"
                        tt="capitalize"
                      >
                        {isCompleted ? '✓ Done' : event.status === 'in_progress' ? 'In Progress' : 'Upcoming'}
                      </Badge>
                    </Group>
                  </Paper>
                )
              })}
            </Stack>
          </Box>
        ))}
        {timelineEvents.length === 0 && (
          <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5', textAlign: 'center' }}>
            <Text size="xl" mb="xs">📅</Text>
            <Text fw={500}>No timeline events yet</Text>
            <Text c="dimmed" size="sm">Events will appear here as you plan your wedding</Text>
          </Card>
        )}
      </Stack>
    </Box>
  )
}
