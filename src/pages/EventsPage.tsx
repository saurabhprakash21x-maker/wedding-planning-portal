import { useState } from 'react'
import {
  Box, Button, Card, Group, Stack, Text, Title, Badge, ActionIcon,
  TextInput, Modal, SimpleGrid, Paper, Progress, Select, Textarea,
  NumberInput, ThemeIcon, Divider, Tooltip, Checkbox, Collapse,
  MultiSelect, Tabs, ScrollArea,
} from '@mantine/core'
import {
  IconPlus, IconEdit, IconTrash, IconCalendar, IconMapPin,
  IconUsers, IconWallet, IconCheck, IconClock, IconSparkles,
  IconChevronDown, IconChevronUp, IconBuildingStore, IconShirt,
  IconNotes, IconChecklist, IconArrowLeft,
} from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'
import { useActiveWorkspace, type WeddingEvent, type WeddingType } from '../store/useWeddingStore'

// Event-specific checklist templates
const EVENT_CHECKLISTS: Record<string, string[]> = {
  'Roka': ['Finalize date with both families', 'Book venue/home setup', 'Order sweets & mithai', 'Arrange ring/shagun items', 'Book photographer', 'Plan outfit for couple'],
  'Engagement': ['Book venue', 'Order rings', 'Arrange photographer', 'Plan outfit', 'Order cake', 'Send invitations', 'Book decorator'],
  'Mehendi': ['Book mehendi artist', 'Arrange seating & cushions', 'Order refreshments & snacks', 'Plan mehendi games & activities', 'Set up music/playlist', 'Arrange lighting & decor', 'Plan bride\'s outfit', 'Book photographer for mehendi shots'],
  'Haldi': ['Arrange haldi/turmeric paste', 'Set up outdoor seating', 'Order yellow flowers & marigolds', 'Plan traditional outfits (yellow theme)', 'Arrange music & dhol', 'Book photographer', 'Order refreshments'],
  'Sangeet': ['Book choreographer', 'Finalize performance list', 'Book DJ / sound system', 'Arrange dance floor & stage', 'Plan lighting & effects', 'Order food & drinks', 'Finalize couple\'s outfit', 'Create song playlist', 'Rehearse performances', 'Book photographer/videographer'],
  'Baraat': ['Book dhol / band baaja', 'Arrange ghodi (horse) for groom', 'Plan baraat route', 'Arrange fireworks (if permitted)', 'Book DJ for baraat', 'Arrange welcome drinks at venue', 'Plan groom\'s entry', 'Coordinate with venue for timing'],
  'Pheras': ['Confirm pandit/priest', 'Arrange mandap decoration', 'Get havan samagri & pooja items', 'Coordinate ritual sequence', 'Arrange seating for families', 'Plan varmala ceremony', 'Arrange kanyadaan items', 'Book photographer for ceremony'],
  'Wedding': ['Confirm pandit/priest', 'Arrange mandap', 'Get pooja items', 'Coordinate rituals', 'Arrange seating', 'Book photographer', 'Plan couple\'s entry', 'Arrange garlands'],
  'Nikah': ['Confirm Maulvi/Qazi', 'Arrange Nikah venue', 'Prepare Nikahnama', 'Arrange witnesses', 'Plan Mehr amount', 'Book photographer', 'Arrange seating'],
  'Anand Karaj': ['Confirm Granthi', 'Book Gurudwara', 'Arrange Rumala Sahib', 'Plan Lavaan ceremony', 'Arrange Kirtan', 'Book photographer'],
  'Vidaai': ['Arrange car decoration', 'Plan emotional moments photography', 'Prepare bride\'s farewell items', 'Coordinate with family', 'Arrange rice/flowers for throwing'],
  'Reception': ['Finalize guest list', 'Book DJ / band', 'Plan couple\'s grand entry', 'Arrange stage & backdrop', 'Finalize menu & live counters', 'Order wedding cake', 'Plan first dance', 'Arrange return gifts', 'Book photographer/videographer', 'Plan seating arrangement'],
  'Griha Pravesh': ['Decorate entrance', 'Arrange aarti thali', 'Plan welcome rituals', 'Arrange rice & kumkum', 'Prepare kalash'],
  'Church Ceremony': ['Confirm priest/pastor', 'Book church', 'Arrange choir/music', 'Plan readings', 'Arrange flowers', 'Book photographer'],
  'Bridal Shower': ['Book venue', 'Plan games & activities', 'Order cake & food', 'Arrange decorations', 'Plan gifts', 'Send invitations'],
  'Garba': ['Book venue with dance floor', 'Arrange dandiya sticks', 'Book DJ with garba music', 'Plan traditional outfits', 'Order food & drinks'],
}

function getChecklistForEvent(eventName: string): string[] {
  // Try exact match first, then partial match
  for (const [key, items] of Object.entries(EVENT_CHECKLISTS)) {
    if (eventName.toLowerCase().includes(key.toLowerCase())) return items
  }
  // Default checklist
  return ['Book venue', 'Confirm date & time', 'Arrange decoration', 'Order food & drinks', 'Book photographer', 'Plan outfits', 'Send invitations to guests']
}

const WEDDING_TYPE_EVENTS: Record<string, { name: string; icon: string; desc: string }[]> = {
  north_indian: [
    { name: 'Roka / Engagement', icon: '💍', desc: 'Formal engagement ceremony' },
    { name: 'Mehendi', icon: '🌿', desc: 'Henna application ceremony' },
    { name: 'Haldi', icon: '🟡', desc: 'Turmeric ceremony for bride & groom' },
    { name: 'Sangeet', icon: '🎶', desc: 'Music, dance & celebration night' },
    { name: 'Baraat', icon: '🐴', desc: 'Groom\'s procession to the venue' },
    { name: 'Pheras / Wedding', icon: '🔥', desc: 'Main wedding ceremony with sacred fire' },
    { name: 'Vidaai', icon: '😢', desc: 'Bride\'s farewell from her family' },
    { name: 'Reception', icon: '🎉', desc: 'Grand reception dinner & party' },
    { name: 'Griha Pravesh', icon: '🏠', desc: 'Bride\'s welcome to new home' },
  ],
  south_indian: [
    { name: 'Nischayathartham', icon: '💍', desc: 'Engagement ceremony' },
    { name: 'Mehendi', icon: '🌿', desc: 'Henna ceremony' },
    { name: 'Haldi / Nalugu', icon: '🟡', desc: 'Turmeric ceremony' },
    { name: 'Sangeet', icon: '🎶', desc: 'Music & dance night' },
    { name: 'Muhurtham', icon: '🕉️', desc: 'Auspicious wedding ceremony' },
    { name: 'Kanyadaanam', icon: '🙏', desc: 'Giving away of the bride' },
    { name: 'Talambralu', icon: '🌾', desc: 'Rice shower ritual' },
    { name: 'Reception', icon: '🎉', desc: 'Reception dinner' },
  ],
  bengali: [
    { name: 'Aashirbaad', icon: '🙏', desc: 'Blessing ceremony' },
    { name: 'Gaye Holud', icon: '🟡', desc: 'Turmeric ceremony' },
    { name: 'Mehendi', icon: '🌿', desc: 'Henna ceremony' },
    { name: 'Sangeet', icon: '🎶', desc: 'Music night' },
    { name: 'Shubho Drishti', icon: '👀', desc: 'First look ceremony' },
    { name: 'Saat Paak', icon: '🔄', desc: 'Seven rounds ceremony' },
    { name: 'Sindoor Daan', icon: '🔴', desc: 'Vermillion ceremony' },
    { name: 'Reception', icon: '🎉', desc: 'Reception party' },
  ],
  punjabi: [
    { name: 'Roka', icon: '💍', desc: 'Engagement ceremony' },
    { name: 'Mehendi', icon: '🌿', desc: 'Henna ceremony' },
    { name: 'Haldi / Vatna', icon: '🟡', desc: 'Turmeric ceremony' },
    { name: 'Sangeet / Ladies Sangeet', icon: '🎶', desc: 'Music & dance night' },
    { name: 'Chooda Ceremony', icon: '🔴', desc: 'Bangles ceremony for bride' },
    { name: 'Baraat', icon: '🐴', desc: 'Groom\'s procession' },
    { name: 'Anand Karaj / Pheras', icon: '🔥', desc: 'Wedding ceremony' },
    { name: 'Vidaai', icon: '😢', desc: 'Bride\'s farewell' },
    { name: 'Reception', icon: '🎉', desc: 'Grand reception' },
  ],
  muslim: [
    { name: 'Istikhara', icon: '🤲', desc: 'Prayer for guidance' },
    { name: 'Mehendi', icon: '🌿', desc: 'Henna ceremony' },
    { name: 'Haldi', icon: '🟡', desc: 'Turmeric ceremony' },
    { name: 'Nikah', icon: '📜', desc: 'Islamic marriage ceremony' },
    { name: 'Walima', icon: '🎉', desc: 'Wedding feast / reception' },
    { name: 'Rukhsati', icon: '😢', desc: 'Bride\'s farewell' },
  ],
  sikh: [
    { name: 'Roka', icon: '💍', desc: 'Engagement' },
    { name: 'Mehendi', icon: '🌿', desc: 'Henna ceremony' },
    { name: 'Sangeet', icon: '🎶', desc: 'Music night' },
    { name: 'Milni', icon: '🤝', desc: 'Meeting of families' },
    { name: 'Anand Karaj', icon: '🕉️', desc: 'Sikh wedding ceremony at Gurudwara' },
    { name: 'Doli', icon: '😢', desc: 'Bride\'s farewell' },
    { name: 'Reception', icon: '🎉', desc: 'Reception party' },
  ],
  christian: [
    { name: 'Engagement', icon: '💍', desc: 'Engagement ceremony' },
    { name: 'Bridal Shower', icon: '🎀', desc: 'Pre-wedding celebration' },
    { name: 'Church Ceremony', icon: '⛪', desc: 'Wedding at church' },
    { name: 'Reception', icon: '🎉', desc: 'Reception dinner & dance' },
  ],
  gujarati: [
    { name: 'Gol Dhana', icon: '💍', desc: 'Engagement ceremony' },
    { name: 'Mehendi', icon: '🌿', desc: 'Henna ceremony' },
    { name: 'Pithi', icon: '🟡', desc: 'Turmeric ceremony' },
    { name: 'Garba / Sangeet', icon: '💃', desc: 'Garba & dance night' },
    { name: 'Baraat / Jaan', icon: '🐴', desc: 'Groom\'s procession' },
    { name: 'Pheras', icon: '🔥', desc: 'Wedding ceremony' },
    { name: 'Vidaai', icon: '😢', desc: 'Bride\'s farewell' },
    { name: 'Reception', icon: '🎉', desc: 'Reception party' },
  ],
  marathi: [
    { name: 'Sakhar Puda', icon: '💍', desc: 'Engagement ceremony' },
    { name: 'Mehendi', icon: '🌿', desc: 'Henna ceremony' },
    { name: 'Haldi', icon: '🟡', desc: 'Turmeric ceremony' },
    { name: 'Sangeet', icon: '🎶', desc: 'Music night' },
    { name: 'Kelvan', icon: '🍽️', desc: 'Pre-wedding feast' },
    { name: 'Pheras', icon: '🔥', desc: 'Wedding ceremony' },
    { name: 'Reception', icon: '🎉', desc: 'Reception party' },
  ],
  other: [
    { name: 'Engagement', icon: '💍', desc: 'Engagement ceremony' },
    { name: 'Mehendi', icon: '🌿', desc: 'Henna ceremony' },
    { name: 'Sangeet', icon: '🎶', desc: 'Music & dance night' },
    { name: 'Wedding Ceremony', icon: '🔥', desc: 'Main wedding ceremony' },
    { name: 'Reception', icon: '🎉', desc: 'Reception party' },
  ],
}

const STATUS_COLORS = { planning: 'orange', confirmed: 'blue', completed: 'green' }
const STATUS_HEX = { planning: '#f59f00', confirmed: '#339af0', completed: '#2f9e44' }

// Per-event checklist stored in component state (keyed by event id)
type EventChecklist = Record<string, { text: string; done: boolean }[]>

export default function EventsPage() {
  const { workspace, weddingEvents, guests, vendors, addWeddingEvent, updateWeddingEvent, deleteWeddingEvent } = useActiveWorkspace()
  const [eventModal, setEventModal] = useState(false)
  const [editingEvent, setEditingEvent] = useState<WeddingEvent | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [checklists, setChecklists] = useState<EventChecklist>({})
  const [newCheckItem, setNewCheckItem] = useState('')
  const [form, setForm] = useState({ name: '', icon: '🎉', date: '', time: '', endTime: '', venue: '', description: '', dressCode: '', budget: 0, status: 'planning' as WeddingEvent['status'] })

  const currency = workspace?.currency || '₹'
  const fmt = (n: number) => currency + n.toLocaleString('en-IN')
  const totalEventBudget = weddingEvents.reduce((s, e) => s + e.budget, 0)
  const confirmedEvents = weddingEvents.filter((e) => e.status === 'confirmed').length
  const completedEvents = weddingEvents.filter((e) => e.status === 'completed').length
  const weddingType = workspace?.weddingType || 'north_indian'
  const templateEvents = WEDDING_TYPE_EVENTS[weddingType] || WEDDING_TYPE_EVENTS.other

  // Initialize checklist for an event if not already done
  const getChecklist = (event: WeddingEvent) => {
    if (!checklists[event.id]) {
      const items = getChecklistForEvent(event.name).map((text) => ({ text, done: false }))
      setChecklists((prev) => ({ ...prev, [event.id]: items }))
      return items
    }
    return checklists[event.id]
  }

  const toggleCheckItem = (eventId: string, idx: number) => {
    setChecklists((prev) => ({
      ...prev,
      [eventId]: prev[eventId].map((item, i) => i === idx ? { ...item, done: !item.done } : item),
    }))
  }

  const addCheckItem = (eventId: string) => {
    if (!newCheckItem.trim()) return
    setChecklists((prev) => ({
      ...prev,
      [eventId]: [...(prev[eventId] || []), { text: newCheckItem.trim(), done: false }],
    }))
    setNewCheckItem('')
  }

  const removeCheckItem = (eventId: string, idx: number) => {
    setChecklists((prev) => ({
      ...prev,
      [eventId]: prev[eventId].filter((_, i) => i !== idx),
    }))
  }

  const generateEventsFromTemplate = () => {
    const wd = workspace?.weddingDate ? new Date(workspace.weddingDate) : new Date(Date.now() + 365 * 86400000)
    templateEvents.forEach((t, i) => {
      const daysBefore = Math.max(0, templateEvents.length - 1 - i)
      const eventDate = new Date(wd)
      eventDate.setDate(eventDate.getDate() - daysBefore)
      addWeddingEvent({
        id: `evt-${Date.now()}-${i}`,
        name: t.name, icon: t.icon,
        date: eventDate.toISOString().split('T')[0],
        venue: i === templateEvents.length - 2 ? (workspace?.venue || '') : '',
        description: t.desc, guestIds: [], vendorIds: [],
        budget: 0, spent: 0, status: 'planning', order: i,
      })
    })
    notifications.show({ title: '🎊 Events created!', message: `${templateEvents.length} events generated`, color: 'green' })
  }

  const handleSave = () => {
    if (!form.name) { notifications.show({ title: 'Name required', message: 'Enter event name', color: 'red' }); return }
    if (editingEvent) {
      updateWeddingEvent(editingEvent.id, { ...form, budget: Number(form.budget) })
    } else {
      addWeddingEvent({ id: `evt-${Date.now()}`, ...form, budget: Number(form.budget), spent: 0, guestIds: [], vendorIds: [], order: weddingEvents.length })
    }
    setEventModal(false)
    setEditingEvent(null)
    setForm({ name: '', icon: '🎉', date: '', time: '', endTime: '', venue: '', description: '', dressCode: '', budget: 0, status: 'planning' })
  }

  const openEdit = (e: WeddingEvent) => {
    setEditingEvent(e)
    setForm({ name: e.name, icon: e.icon, date: e.date || '', time: e.time || '', endTime: e.endTime || '', venue: e.venue, description: e.description, dressCode: e.dressCode || '', budget: e.budget, status: e.status })
    setEventModal(true)
  }

  const guestOptions = guests.map((g) => ({ value: g.id, label: `${g.firstName} ${g.lastName}` }))
  const vendorOptions = vendors.map((v) => ({ value: v.id, label: `${v.name} (${v.category})` }))

  return (
    <Box pb="xl">
      <Group justify="space-between" mb="xl">
        <Box>
          <Title order={2} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>Wedding Events</Title>
          <Text c="dimmed" size="sm">Click any event to see its planning details</Text>
        </Box>
        <Button leftSection={<IconPlus size={16} />} onClick={() => { setEditingEvent(null); setForm({ name: '', icon: '🎉', date: '', time: '', endTime: '', venue: '', description: '', dressCode: '', budget: 0, status: 'planning' }); setEventModal(true) }} style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}>Add Event</Button>
      </Group>

      {/* Summary */}
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md" mb="xl">
        <Card radius="xl" p="lg" style={{ border: '1px solid #f0ebe5' }}>
          <ThemeIcon size={36} radius="md" style={{ background: '#C9956C18' }} mb="xs"><IconCalendar size={18} color="#C9956C" /></ThemeIcon>
          <Text size="xl" fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#C9956C' }}>{weddingEvents.length}</Text>
          <Text size="xs" c="dimmed">Total Events</Text>
        </Card>
        <Card radius="xl" p="lg" style={{ border: '1px solid #f0ebe5' }}>
          <ThemeIcon size={36} radius="md" style={{ background: '#6B9E7818' }} mb="xs"><IconCheck size={18} color="#6B9E78" /></ThemeIcon>
          <Text size="xl" fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#6B9E78' }}>{confirmedEvents + completedEvents}</Text>
          <Text size="xs" c="dimmed">Confirmed</Text>
        </Card>
        <Card radius="xl" p="lg" style={{ border: '1px solid #f0ebe5' }}>
          <ThemeIcon size={36} radius="md" style={{ background: '#8B735518' }} mb="xs"><IconWallet size={18} color="#8B7355" /></ThemeIcon>
          <Text size="xl" fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#8B7355' }}>{fmt(totalEventBudget)}</Text>
          <Text size="xs" c="dimmed">Event Budget</Text>
        </Card>
        <Card radius="xl" p="lg" style={{ border: '1px solid #f0ebe5' }}>
          <ThemeIcon size={36} radius="md" style={{ background: '#d0946818' }} mb="xs"><IconUsers size={18} color="#d09468" /></ThemeIcon>
          <Text size="xl" fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#d09468' }}>{guests.length}</Text>
          <Text size="xs" c="dimmed">Total Guests</Text>
        </Card>
      </SimpleGrid>

      {/* Empty state */}
      {weddingEvents.length === 0 && (
        <Card radius="xl" p="xl" mb="md" style={{ border: '2px dashed rgba(201,149,108,0.4)', background: 'rgba(201,149,108,0.04)', textAlign: 'center' }}>
          <Stack align="center" gap="md">
            <IconSparkles size={48} color="#C9956C" style={{ opacity: 0.5 }} />
            <Title order={3} style={{ fontFamily: "'Cormorant Garamond', serif" }}>No events yet!</Title>
            <Text c="dimmed" size="sm" maw={400}>Generate events based on your wedding type, or add them manually.</Text>
            <Group>
              <Button size="lg" leftSection={<IconSparkles size={18} />} onClick={generateEventsFromTemplate} style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}>
                Generate {weddingType.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())} Events
              </Button>
              <Button size="lg" variant="light" color="roseGold" leftSection={<IconPlus size={18} />} onClick={() => setEventModal(true)}>Add Manually</Button>
            </Group>
          </Stack>
        </Card>
      )}

      {/* Event Cards */}
      <Stack gap="md">
        {weddingEvents.sort((a, b) => {
          if (a.date && b.date) return new Date(a.date).getTime() - new Date(b.date).getTime()
          return a.order - b.order
        }).map((event) => {
          const isExpanded = expandedId === event.id
          const budgetPct = event.budget > 0 ? Math.min(100, Math.round((event.spent / event.budget) * 100)) : 0
          const guestCount = event.guestIds.length || guests.length
          const daysUntil = event.date ? Math.ceil((new Date(event.date).getTime() - Date.now()) / 86400000) : null
          const checklist = getChecklist(event)
          const checkDone = checklist.filter((c) => c.done).length
          const checkTotal = checklist.length
          const checkPct = checkTotal > 0 ? Math.round((checkDone / checkTotal) * 100) : 0

          return (
            <Card key={event.id} radius="xl" p={0} style={{ border: '1px solid #f0ebe5', borderLeft: `4px solid ${STATUS_HEX[event.status]}`, overflow: 'hidden' }}>
              {/* Clickable Header */}
              <Box
                p="xl"
                style={{ cursor: 'pointer', transition: 'background 0.15s' }}
                onClick={() => setExpandedId(isExpanded ? null : event.id)}
              >
                <Group justify="space-between" mb="sm">
                  <Group gap="sm">
                    <Text size="2rem">{event.icon}</Text>
                    <Box>
                      <Group gap="xs">
                        <Text fw={700} size="lg" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{event.name}</Text>
                        <Badge size="sm" color={STATUS_COLORS[event.status]} variant="light" tt="capitalize">{event.status}</Badge>
                        {daysUntil !== null && daysUntil > 0 && daysUntil < 60 && (
                          <Badge size="xs" color="roseGold" variant="filled">{daysUntil}d away</Badge>
                        )}
                        {checkTotal > 0 && (
                          <Badge size="xs" variant="light" color={checkPct === 100 ? 'green' : 'gray'}>{checkDone}/{checkTotal} tasks</Badge>
                        )}
                      </Group>
                      <Text size="sm" c="dimmed">{event.description}</Text>
                    </Box>
                  </Group>
                  <Group gap="xs">
                    <ActionIcon variant="subtle" color="gray" onClick={(e) => { e.stopPropagation(); openEdit(event) }}><IconEdit size={16} /></ActionIcon>
                    <ActionIcon variant="subtle" color="red" onClick={(e) => { e.stopPropagation(); deleteWeddingEvent(event.id); notifications.show({ title: 'Event deleted', message: `${event.name} removed`, color: 'red' }) }}><IconTrash size={16} /></ActionIcon>
                    {isExpanded ? <IconChevronUp size={18} color="#999" /> : <IconChevronDown size={18} color="#999" />}
                  </Group>
                </Group>

                {/* Quick Info Row */}
                <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="xs">
                  {event.date && (
                    <Paper p="xs" radius="sm" style={{ background: '#fdf8f4' }}>
                      <Group gap={4}><IconCalendar size={12} color="#999" /><Text size="xs" c="dimmed">Date</Text></Group>
                      <Text size="sm" fw={500}>{new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                      {event.time && <Text size="xs" c="dimmed">{event.time}{event.endTime ? ` – ${event.endTime}` : ''}</Text>}
                    </Paper>
                  )}
                  {event.venue && (
                    <Paper p="xs" radius="sm" style={{ background: '#fdf8f4' }}>
                      <Group gap={4}><IconMapPin size={12} color="#999" /><Text size="xs" c="dimmed">Venue</Text></Group>
                      <Text size="sm" fw={500} truncate>{event.venue}</Text>
                    </Paper>
                  )}
                  <Paper p="xs" radius="sm" style={{ background: '#fdf8f4' }}>
                    <Group gap={4}><IconUsers size={12} color="#999" /><Text size="xs" c="dimmed">Guests</Text></Group>
                    <Text size="sm" fw={500}>{event.guestIds.length > 0 ? `${event.guestIds.length} selected` : `All ${guests.length}`}</Text>
                  </Paper>
                  <Paper p="xs" radius="sm" style={{ background: '#fdf8f4' }}>
                    <Group gap={4}><IconChecklist size={12} color="#999" /><Text size="xs" c="dimmed">Progress</Text></Group>
                    <Text size="sm" fw={500}>{checkPct}%</Text>
                    <Progress value={checkPct} size="xs" radius="xl" color={checkPct === 100 ? 'green' : '#C9956C'} mt={2} />
                  </Paper>
                </SimpleGrid>
              </Box>

              {/* Expanded Detail Panel */}
              <Collapse in={isExpanded}>
                <Divider />
                <Box p="xl" style={{ background: '#fdfaf7' }}>
                  <Tabs defaultValue="checklist" variant="outline" radius="md">
                    <Tabs.List mb="md">
                      <Tabs.Tab value="checklist" leftSection={<IconChecklist size={14} />}>
                        Checklist ({checkDone}/{checkTotal})
                      </Tabs.Tab>
                      <Tabs.Tab value="guests" leftSection={<IconUsers size={14} />}>
                        Guests
                      </Tabs.Tab>
                      <Tabs.Tab value="vendors" leftSection={<IconBuildingStore size={14} />}>
                        Vendors
                      </Tabs.Tab>
                      <Tabs.Tab value="details" leftSection={<IconNotes size={14} />}>
                        Details
                      </Tabs.Tab>
                    </Tabs.List>

                    {/* CHECKLIST TAB */}
                    <Tabs.Panel value="checklist">
                      <Stack gap="xs">
                        {checkTotal > 0 && (
                          <Group gap="xs" mb="xs">
                            <Progress value={checkPct} style={{ flex: 1 }} size="sm" radius="xl" color={checkPct === 100 ? 'green' : '#C9956C'} />
                            <Text size="xs" fw={500} c={checkPct === 100 ? 'green' : 'dimmed'}>{checkPct}%</Text>
                          </Group>
                        )}
                        {checklist.map((item, idx) => (
                          <Paper key={idx} p="sm" radius="md" style={{ border: '1px solid #f0ebe5', opacity: item.done ? 0.7 : 1 }}>
                            <Group justify="space-between">
                              <Checkbox
                                label={<Text size="sm" td={item.done ? 'line-through' : undefined} c={item.done ? 'dimmed' : undefined}>{item.text}</Text>}
                                checked={item.done}
                                onChange={() => toggleCheckItem(event.id, idx)}
                                color="roseGold"
                              />
                              <ActionIcon size="xs" variant="subtle" color="red" onClick={() => removeCheckItem(event.id, idx)}>
                                <IconTrash size={12} />
                              </ActionIcon>
                            </Group>
                          </Paper>
                        ))}
                        <Group gap="xs" mt="xs">
                          <TextInput
                            placeholder="Add a task..."
                            value={newCheckItem}
                            onChange={(e) => setNewCheckItem(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') addCheckItem(event.id) }}
                            style={{ flex: 1 }}
                            size="sm"
                            radius="md"
                          />
                          <Button size="sm" variant="light" color="roseGold" onClick={() => addCheckItem(event.id)} leftSection={<IconPlus size={14} />}>Add</Button>
                        </Group>
                      </Stack>
                    </Tabs.Panel>

                    {/* GUESTS TAB */}
                    <Tabs.Panel value="guests">
                      <Stack gap="md">
                        <Text size="sm" c="dimmed">Select which guests are invited to this event. Leave empty for "all guests".</Text>
                        <MultiSelect
                          data={guestOptions}
                          value={event.guestIds}
                          onChange={(ids) => updateWeddingEvent(event.id, { guestIds: ids })}
                          placeholder="Search & select guests..."
                          searchable
                          clearable
                          maxDropdownHeight={200}
                        />
                        <Paper p="md" radius="md" style={{ background: '#fff', border: '1px solid #f0ebe5' }}>
                          <Group justify="space-between">
                            <Text size="sm" fw={500}>
                              {event.guestIds.length > 0
                                ? `${event.guestIds.length} guests selected for ${event.name}`
                                : `All ${guests.length} guests invited (no filter applied)`}
                            </Text>
                            {event.guestIds.length > 0 && (
                              <Button size="xs" variant="subtle" color="gray" onClick={() => updateWeddingEvent(event.id, { guestIds: [] })}>
                                Reset to All
                              </Button>
                            )}
                          </Group>
                        </Paper>
                      </Stack>
                    </Tabs.Panel>

                    {/* VENDORS TAB */}
                    <Tabs.Panel value="vendors">
                      <Stack gap="md">
                        <Text size="sm" c="dimmed">Assign vendors working on this event.</Text>
                        <MultiSelect
                          data={vendorOptions}
                          value={event.vendorIds}
                          onChange={(ids) => updateWeddingEvent(event.id, { vendorIds: ids })}
                          placeholder="Search & assign vendors..."
                          searchable
                          clearable
                        />
                        {event.vendorIds.length > 0 && (
                          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xs">
                            {event.vendorIds.map((vid) => {
                              const v = vendors.find((vv) => vv.id === vid)
                              if (!v) return null
                              return (
                                <Paper key={vid} p="sm" radius="md" style={{ border: '1px solid #f0ebe5' }}>
                                  <Group gap="xs">
                                    <Badge size="xs" variant="light" color="roseGold">{v.category}</Badge>
                                    <Text size="sm" fw={500}>{v.name}</Text>
                                  </Group>
                                  <Text size="xs" c="dimmed">{v.contact}</Text>
                                </Paper>
                              )
                            })}
                          </SimpleGrid>
                        )}
                        {event.vendorIds.length === 0 && (
                          <Paper p="md" radius="md" style={{ background: '#fff', border: '1px dashed #e0d5ca', textAlign: 'center' }}>
                            <Text size="sm" c="dimmed">No vendors assigned yet</Text>
                          </Paper>
                        )}
                      </Stack>
                    </Tabs.Panel>

                    {/* DETAILS TAB */}
                    <Tabs.Panel value="details">
                      <Stack gap="md">
                        <SimpleGrid cols={2} spacing="md">
                          <Box>
                            <Text size="sm" fw={500} mb="xs">💰 Event Budget</Text>
                            <NumberInput
                              value={event.budget}
                              onChange={(v) => updateWeddingEvent(event.id, { budget: Number(v) })}
                              prefix={`${currency} `}
                              thousandSeparator=","
                              size="sm"
                            />
                            {event.budget > 0 && (
                              <Group gap="xs" mt="xs">
                                <Text size="xs" c="dimmed">Spent: {fmt(event.spent)}</Text>
                                <Progress value={budgetPct} style={{ flex: 1 }} size="xs" radius="xl" color={budgetPct > 90 ? 'red' : 'roseGold'} />
                              </Group>
                            )}
                          </Box>
                          <Box>
                            <Text size="sm" fw={500} mb="xs">👗 Dress Code</Text>
                            <TextInput
                              value={event.dressCode || ''}
                              onChange={(e) => updateWeddingEvent(event.id, { dressCode: e.target.value })}
                              placeholder="e.g. Traditional Yellow, Formal, etc."
                              size="sm"
                            />
                          </Box>
                        </SimpleGrid>
                        <Box>
                          <Text size="sm" fw={500} mb="xs">📋 Status</Text>
                          <Group gap="xs">
                            {(['planning', 'confirmed', 'completed'] as const).map((s) => (
                              <Button
                                key={s}
                                size="xs"
                                variant={event.status === s ? 'filled' : 'light'}
                                color={STATUS_COLORS[s]}
                                onClick={() => updateWeddingEvent(event.id, { status: s })}
                                tt="capitalize"
                              >
                                {s === 'planning' ? '📋' : s === 'confirmed' ? '✅' : '🎉'} {s}
                              </Button>
                            ))}
                          </Group>
                        </Box>
                        <Box>
                          <Text size="sm" fw={500} mb="xs">📝 Notes</Text>
                          <Textarea
                            value={event.description}
                            onChange={(e) => updateWeddingEvent(event.id, { description: e.target.value })}
                            placeholder="Add notes about this event..."
                            minRows={3}
                            autosize
                          />
                        </Box>
                      </Stack>
                    </Tabs.Panel>
                  </Tabs>
                </Box>
              </Collapse>
            </Card>
          )
        })}
      </Stack>

      {/* Add/Edit Modal */}
      <Modal opened={eventModal} onClose={() => { setEventModal(false); setEditingEvent(null) }} title={<Text fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20 }}>{editingEvent ? 'Edit Event' : 'Add Event'}</Text>} radius="xl" size="lg">
        <Stack gap="md">
          <Group grow>
            <TextInput label="Event Name" placeholder="e.g. Sangeet Night" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <TextInput label="Icon" placeholder="🎶" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} style={{ maxWidth: 80 }} />
          </Group>
          <Textarea label="Description" placeholder="Brief description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <SimpleGrid cols={3}>
            <TextInput label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <TextInput label="Start Time" placeholder="7:00 PM" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
            <TextInput label="End Time" placeholder="11:00 PM" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
          </SimpleGrid>
          <TextInput label="Venue" placeholder="e.g. The Taj Ballroom" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
          <SimpleGrid cols={3}>
            <NumberInput label={`Budget (${currency})`} value={form.budget} onChange={(v) => setForm({ ...form, budget: Number(v) })} prefix={`${currency} `} thousandSeparator="," />
            <TextInput label="Dress Code" placeholder="e.g. Traditional" value={form.dressCode} onChange={(e) => setForm({ ...form, dressCode: e.target.value })} />
            <Select label="Status" data={[{ value: 'planning', label: '📋 Planning' }, { value: 'confirmed', label: '✅ Confirmed' }, { value: 'completed', label: '🎉 Completed' }]} value={form.status} onChange={(v) => { if (v) setForm({ ...form, status: v as WeddingEvent['status'] }) }} />
          </SimpleGrid>
          <Group justify="flex-end" mt="sm">
            <Button variant="subtle" color="gray" onClick={() => { setEventModal(false); setEditingEvent(null) }}>Cancel</Button>
            <Button onClick={handleSave} style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}>{editingEvent ? 'Save' : 'Add Event'}</Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  )
}
