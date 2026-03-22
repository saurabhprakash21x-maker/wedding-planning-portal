import { useState, useEffect } from 'react'
import {
  Box, Button, Card, Group, Stack, Text, Title, Badge, ActionIcon,
  SimpleGrid, Paper, Progress, Select, Checkbox, ThemeIcon, Divider,
  RingProgress, Tooltip, TextInput,
} from '@mantine/core'
import {
  IconCalendar, IconMapPin, IconUsers, IconCheck, IconClock,
  IconPhone, IconAlertTriangle, IconPlayerPlay, IconConfetti,
  IconBuildingStore, IconChecklist, IconArrowRight,
} from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'
import { useActiveWorkspace } from '../store/useWeddingStore'

// Game day checklist templates per event type
const GAMEDAY_CHECKLISTS: Record<string, string[]> = {
  'Mehendi': ['Mehendi artist arrived', 'Seating arranged', 'Music system ready', 'Refreshments set up', 'Photographer on site', 'Bride ready', 'Lighting checked'],
  'Haldi': ['Haldi paste prepared', 'Outdoor setup ready', 'Flowers & marigolds placed', 'Music/dhol ready', 'Photographer on site', 'Outfits ready', 'Refreshments set'],
  'Sangeet': ['Sound system tested', 'Stage & dance floor ready', 'Lighting & effects checked', 'DJ arrived & set up', 'Performances rehearsed', 'Food counters ready', 'Photographer/videographer on site', 'Couple outfits ready', 'Guest seating arranged'],
  'Baraat': ['Dhol/band arrived', 'Ghodi (horse) ready', 'Fireworks arranged', 'Baraat route confirmed', 'Welcome drinks at venue', 'Groom dressed & ready', 'DJ for baraat ready', 'Photographer positioned'],
  'Pheras': ['Pandit/priest confirmed & arrived', 'Mandap decorated', 'Havan samagri ready', 'Seating for families arranged', 'Garlands (varmala) ready', 'Photographer positioned', 'Sound system for mantras', 'Bride & groom ready'],
  'Wedding': ['Priest/officiant arrived', 'Venue decorated', 'Ceremony items ready', 'Seating arranged', 'Photographer positioned', 'Sound system ready', 'Couple ready'],
  'Nikah': ['Maulvi/Qazi arrived', 'Nikahnama prepared', 'Witnesses present', 'Venue ready', 'Photographer on site', 'Seating arranged'],
  'Reception': ['Venue fully decorated', 'Stage & backdrop ready', 'DJ/band sound checked', 'Food counters set up', 'Wedding cake in place', 'Return gifts arranged', 'Photographer/videographer ready', 'Valet/parking arranged', 'Guest registration desk ready', 'Couple entry planned'],
  'Vidaai': ['Car decorated', 'Photographer ready for emotional moments', 'Farewell items prepared', 'Family coordinated'],
}

function getGameDayChecklist(eventName: string): string[] {
  for (const [key, items] of Object.entries(GAMEDAY_CHECKLISTS)) {
    if (eventName.toLowerCase().includes(key.toLowerCase())) return items
  }
  return ['Venue setup complete', 'Vendors arrived', 'Sound system checked', 'Food ready', 'Photographer on site', 'Decoration verified', 'Couple ready']
}

export default function GameDayPage() {
  const { workspace, weddingEvents, guests, vendors } = useActiveWorkspace()
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
  const [checklist, setChecklist] = useState<{ text: string; done: boolean }[]>([])
  const [arrivedGuests, setArrivedGuests] = useState<Set<string>>(new Set())
  const [vendorStatus, setVendorStatus] = useState<Record<string, 'ready' | 'on_site' | 'delayed' | 'issue'>>({})
  const [now, setNow] = useState(new Date())

  const currency = workspace?.currency || '₹'

  // Auto-select today's event
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    const todayEvent = weddingEvents.find((e) => e.date === today)
    if (todayEvent && !selectedEventId) {
      setSelectedEventId(todayEvent.id)
    } else if (!selectedEventId && weddingEvents.length > 0) {
      // Select the next upcoming event
      const upcoming = weddingEvents
        .filter((e) => e.date && new Date(e.date) >= new Date())
        .sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime())
      if (upcoming.length > 0) setSelectedEventId(upcoming[0].id)
    }
  }, [weddingEvents])

  // Initialize checklist when event changes
  useEffect(() => {
    if (selectedEventId) {
      const event = weddingEvents.find((e) => e.id === selectedEventId)
      if (event) {
        setChecklist(getGameDayChecklist(event.name).map((text) => ({ text, done: false })))
        setArrivedGuests(new Set())
        // Initialize vendor statuses
        const vs: Record<string, 'ready' | 'on_site' | 'delayed' | 'issue'> = {}
        event.vendorIds.forEach((vid) => { vs[vid] = 'on_site' })
        setVendorStatus(vs)
      }
    }
  }, [selectedEventId])

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const event = weddingEvents.find((e) => e.id === selectedEventId)
  const eventGuests = event?.guestIds.length ? guests.filter((g) => event.guestIds.includes(g.id)) : guests
  const eventVendors = event?.vendorIds.length ? vendors.filter((v) => event.vendorIds.includes(v.id)) : []
  const checkDone = checklist.filter((c) => c.done).length
  const checkPct = checklist.length > 0 ? Math.round((checkDone / checklist.length) * 100) : 0
  const arrivedPct = eventGuests.length > 0 ? Math.round((arrivedGuests.size / eventGuests.length) * 100) : 0

  const isToday = event?.date === new Date().toISOString().split('T')[0]

  // Countdown
  let countdownText = ''
  if (event?.date) {
    const eventDate = new Date(event.date)
    if (event.time) {
      const [h, m] = event.time.replace(/[APap][Mm]/, '').trim().split(':').map(Number)
      const isPM = event.time.toLowerCase().includes('pm')
      eventDate.setHours(isPM && h !== 12 ? h + 12 : h, m || 0)
    }
    const diff = eventDate.getTime() - now.getTime()
    if (diff > 0) {
      const hours = Math.floor(diff / 3600000)
      const mins = Math.floor((diff % 3600000) / 60000)
      const secs = Math.floor((diff % 60000) / 1000)
      if (hours > 24) {
        countdownText = `${Math.floor(hours / 24)}d ${hours % 24}h`
      } else {
        countdownText = `${hours}h ${mins}m ${secs}s`
      }
    } else {
      countdownText = '🔴 LIVE NOW'
    }
  }

  const eventOptions = weddingEvents
    .sort((a, b) => {
      if (a.date && b.date) return new Date(a.date).getTime() - new Date(b.date).getTime()
      return a.order - b.order
    })
    .map((e) => ({ value: e.id, label: `${e.icon} ${e.name}${e.date ? ` (${new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })})` : ''}` }))

  const vendorStatusColors = { ready: 'green', on_site: 'blue', delayed: 'orange', issue: 'red' }
  const vendorStatusLabels = { ready: '✅ Ready', on_site: '📍 On Site', delayed: '⏳ Delayed', issue: '🚨 Issue' }

  return (
    <Box pb="xl">
      <Group justify="space-between" mb="xl">
        <Box>
          <Title order={2} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>
            🎯 Game Day
          </Title>
          <Text c="dimmed" size="sm">Real-time event command center</Text>
        </Box>
        <Select
          placeholder="Select event"
          data={eventOptions}
          value={selectedEventId}
          onChange={setSelectedEventId}
          style={{ width: 300 }}
          radius="md"
          size="md"
        />
      </Group>

      {!event ? (
        <Card radius="xl" p="xl" style={{ border: '2px dashed rgba(201,149,108,0.4)', background: 'rgba(201,149,108,0.04)', textAlign: 'center' }}>
          <Stack align="center" gap="md">
            <Text size="3rem">🎯</Text>
            <Title order={3} style={{ fontFamily: "'Cormorant Garamond', serif" }}>No event selected</Title>
            <Text c="dimmed" size="sm">Select an event from the dropdown, or create events on the Events page first.</Text>
          </Stack>
        </Card>
      ) : (
        <Stack gap="md">
          {/* Event Header */}
          <Card radius="xl" p="xl" style={{ background: isToday ? 'linear-gradient(135deg, rgba(47,158,68,0.08), rgba(47,158,68,0.02))' : 'linear-gradient(135deg, rgba(201,149,108,0.08), rgba(201,149,108,0.02))', border: `2px solid ${isToday ? 'rgba(47,158,68,0.3)' : 'rgba(201,149,108,0.2)'}` }}>
            <Group justify="space-between" align="flex-start">
              <Group gap="md">
                <Text size="3rem">{event.icon}</Text>
                <Box>
                  <Group gap="xs">
                    <Title order={2} style={{ fontFamily: "'Cormorant Garamond', serif" }}>{event.name}</Title>
                    {isToday && <Badge size="lg" color="green" variant="filled">TODAY</Badge>}
                    <Badge size="md" color={event.status === 'completed' ? 'green' : event.status === 'confirmed' ? 'blue' : 'orange'} variant="light" tt="capitalize">{event.status}</Badge>
                  </Group>
                  <Group gap="md" mt="xs">
                    {event.date && (
                      <Group gap={4}><IconCalendar size={14} color="#999" /><Text size="sm" c="dimmed">{new Date(event.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</Text></Group>
                    )}
                    {event.time && (
                      <Group gap={4}><IconClock size={14} color="#999" /><Text size="sm" c="dimmed">{event.time}{event.endTime ? ` – ${event.endTime}` : ''}</Text></Group>
                    )}
                    {event.venue && (
                      <Group gap={4}><IconMapPin size={14} color="#999" /><Text size="sm" c="dimmed">{event.venue}</Text></Group>
                    )}
                  </Group>
                </Box>
              </Group>
              {countdownText && (
                <Box style={{ textAlign: 'center' }}>
                  <Text size="xs" c="dimmed" mb={4}>COUNTDOWN</Text>
                  <Text size="xl" fw={800} style={{ fontFamily: "'Cormorant Garamond', serif", color: countdownText.includes('LIVE') ? '#e03131' : '#C9956C', fontSize: 28 }}>
                    {countdownText}
                  </Text>
                </Box>
              )}
            </Group>
          </Card>

          {/* Quick Stats */}
          <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md">
            <Card radius="xl" p="lg" style={{ border: '1px solid #f0ebe5', textAlign: 'center' }}>
              <RingProgress size={80} thickness={8} roundCaps sections={[{ value: checkPct, color: checkPct === 100 ? 'green' : '#C9956C' }]} label={<Text size="xs" fw={700} ta="center">{checkPct}%</Text>} mx="auto" mb="xs" />
              <Text size="sm" fw={600}>Checklist</Text>
              <Text size="xs" c="dimmed">{checkDone}/{checklist.length} done</Text>
            </Card>
            <Card radius="xl" p="lg" style={{ border: '1px solid #f0ebe5', textAlign: 'center' }}>
              <RingProgress size={80} thickness={8} roundCaps sections={[{ value: arrivedPct, color: arrivedPct > 80 ? 'green' : '#339af0' }]} label={<Text size="xs" fw={700} ta="center">{arrivedPct}%</Text>} mx="auto" mb="xs" />
              <Text size="sm" fw={600}>Guests Arrived</Text>
              <Text size="xs" c="dimmed">{arrivedGuests.size}/{eventGuests.length}</Text>
            </Card>
            <Card radius="xl" p="lg" style={{ border: '1px solid #f0ebe5', textAlign: 'center' }}>
              <ThemeIcon size={50} radius="xl" style={{ background: '#6B9E7818', margin: '0 auto' }} mb="xs">
                <IconBuildingStore size={24} color="#6B9E78" />
              </ThemeIcon>
              <Text size="sm" fw={600}>Vendors</Text>
              <Text size="xs" c="dimmed">{eventVendors.length} assigned</Text>
            </Card>
            <Card radius="xl" p="lg" style={{ border: '1px solid #f0ebe5', textAlign: 'center' }}>
              <ThemeIcon size={50} radius="xl" style={{ background: '#C9956C18', margin: '0 auto' }} mb="xs">
                <IconClock size={24} color="#C9956C" />
              </ThemeIcon>
              <Text size="sm" fw={600}>Time</Text>
              <Text size="lg" fw={700} style={{ fontFamily: 'monospace' }}>{now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</Text>
            </Card>
          </SimpleGrid>

          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
            {/* Final Checklist */}
            <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5' }}>
              <Group justify="space-between" mb="md">
                <Group gap="xs">
                  <IconChecklist size={20} color="#C9956C" />
                  <Text fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18 }}>Final Checklist</Text>
                </Group>
                <Badge color={checkPct === 100 ? 'green' : 'orange'} variant="light">{checkDone}/{checklist.length}</Badge>
              </Group>
              <Progress value={checkPct} size="sm" radius="xl" color={checkPct === 100 ? 'green' : '#C9956C'} mb="md" />
              <Stack gap="xs" style={{ maxHeight: 350, overflow: 'auto' }}>
                {checklist.map((item, idx) => (
                  <Paper key={idx} p="sm" radius="md" style={{ border: '1px solid #f0ebe5', background: item.done ? 'rgba(47,158,68,0.04)' : '#fff' }}>
                    <Checkbox
                      label={<Text size="sm" td={item.done ? 'line-through' : undefined} c={item.done ? 'dimmed' : undefined} fw={item.done ? 400 : 500}>{item.text}</Text>}
                      checked={item.done}
                      onChange={() => {
                        const updated = [...checklist]
                        updated[idx] = { ...updated[idx], done: !updated[idx].done }
                        setChecklist(updated)
                        if (!updated[idx].done === false) {
                          notifications.show({ title: '✅ Done!', message: item.text, color: 'green' })
                        }
                      }}
                      color="green"
                    />
                  </Paper>
                ))}
              </Stack>
            </Card>

            {/* Vendor Status Board */}
            <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5' }}>
              <Group gap="xs" mb="md">
                <IconBuildingStore size={20} color="#C9956C" />
                <Text fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18 }}>Vendor Status</Text>
              </Group>
              {eventVendors.length === 0 ? (
                <Paper p="xl" radius="md" style={{ border: '1px dashed #e0d5ca', textAlign: 'center' }}>
                  <Text c="dimmed" size="sm">No vendors assigned to this event</Text>
                  <Text c="dimmed" size="xs">Assign vendors from the Events page</Text>
                </Paper>
              ) : (
                <Stack gap="xs">
                  {eventVendors.map((v) => {
                    const status = vendorStatus[v.id] || 'on_site'
                    return (
                      <Paper key={v.id} p="sm" radius="md" style={{ border: '1px solid #f0ebe5' }}>
                        <Group justify="space-between">
                          <Box>
                            <Text size="sm" fw={600}>{v.name}</Text>
                            <Text size="xs" c="dimmed">{v.category}</Text>
                          </Box>
                          <Group gap="xs">
                            <Select
                              size="xs"
                              value={status}
                              onChange={(val) => {
                                if (val) setVendorStatus({ ...vendorStatus, [v.id]: val as any })
                              }}
                              data={Object.entries(vendorStatusLabels).map(([k, l]) => ({ value: k, label: l }))}
                              style={{ width: 130 }}
                              radius="md"
                            />
                            <Tooltip label={`Call ${v.contact}`}>
                              <ActionIcon size="sm" variant="light" color="blue" radius="md">
                                <IconPhone size={14} />
                              </ActionIcon>
                            </Tooltip>
                          </Group>
                        </Group>
                      </Paper>
                    )
                  })}
                </Stack>
              )}

              {/* Emergency Contacts */}
              <Divider my="md" label="📞 Emergency Contacts" labelPosition="center" />
              <Stack gap="xs">
                {eventVendors.slice(0, 4).map((v) => (
                  <Group key={v.id} justify="space-between">
                    <Text size="xs">{v.name}</Text>
                    <Text size="xs" fw={600} c="blue">{v.contact}</Text>
                  </Group>
                ))}
                {workspace?.venue && (
                  <Group justify="space-between">
                    <Text size="xs">Venue ({workspace.venue})</Text>
                    <Text size="xs" fw={600} c="blue">Contact venue</Text>
                  </Group>
                )}
              </Stack>
            </Card>
          </SimpleGrid>

          {/* Guest Arrival Tracker */}
          <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5' }}>
            <Group justify="space-between" mb="md">
              <Group gap="xs">
                <IconUsers size={20} color="#C9956C" />
                <Text fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18 }}>Guest Arrival Tracker</Text>
              </Group>
              <Group gap="md">
                <Badge color="green" variant="light" size="lg">✅ {arrivedGuests.size} Arrived</Badge>
                <Badge color="orange" variant="light" size="lg">⏳ {eventGuests.length - arrivedGuests.size} Pending</Badge>
              </Group>
            </Group>
            <Progress value={arrivedPct} size="md" radius="xl" color={arrivedPct > 80 ? 'green' : '#339af0'} mb="md" />
            <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="xs" style={{ maxHeight: 300, overflow: 'auto' }}>
              {eventGuests.map((g) => {
                const arrived = arrivedGuests.has(g.id)
                return (
                  <Paper
                    key={g.id}
                    p="xs"
                    radius="md"
                    style={{
                      border: `1px solid ${arrived ? '#6B9E7840' : '#f0ebe5'}`,
                      background: arrived ? 'rgba(47,158,68,0.04)' : '#fff',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                    onClick={() => {
                      const next = new Set(arrivedGuests)
                      if (arrived) next.delete(g.id); else next.add(g.id)
                      setArrivedGuests(next)
                    }}
                  >
                    <Group gap="xs" wrap="nowrap">
                      <Checkbox checked={arrived} readOnly size="xs" color="green" />
                      <Box>
                        <Text size="xs" fw={500} truncate>{g.firstName} {g.lastName}</Text>
                        <Text size="xs" c="dimmed">{g.side}</Text>
                      </Box>
                    </Group>
                  </Paper>
                )
              })}
            </SimpleGrid>
          </Card>
        </Stack>
      )}
    </Box>
  )
}
