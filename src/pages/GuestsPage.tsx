import { useState } from 'react'
import {
  Box, Button, Card, Group, Modal, Paper, Select, Stack, Text,
  TextInput, Title, Badge, ActionIcon, SimpleGrid, ThemeIcon,
  Table, Checkbox, Menu, Progress,
} from '@mantine/core'
import { IconPlus, IconTrash, IconDotsVertical, IconUsers, IconCheck, IconX, IconDownload, IconConfetti } from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'
import { useActiveWorkspace, Guest } from '../store/useWeddingStore'

const rsvpColors = { confirmed: 'green', invited: 'blue', declined: 'red', maybe: 'orange' }
const rsvpLabels = { confirmed: '✓ Confirmed', invited: '📧 Invited', declined: '✗ Declined', maybe: '? Maybe' }

export default function GuestsPage() {
  const { guests, addGuest, updateGuest, deleteGuest, weddingEvents } = useActiveWorkspace()
  const [modal, setModal] = useState(false)
  const [filter, setFilter] = useState('all')
  const [sideFilter, setSideFilter] = useState('all')
  const [eventFilter, setEventFilter] = useState<string | null>(null)
  const [newGuest, setNewGuest] = useState<Partial<Guest>>({
    firstName: '', lastName: '', email: '', phone: '',
    rsvpStatus: 'invited', side: 'both', mealPreference: '', plusOne: false,
  })

  const confirmed = guests.filter((g) => g.rsvpStatus === 'confirmed').length
  const invited = guests.filter((g) => g.rsvpStatus === 'invited').length
  const declined = guests.filter((g) => g.rsvpStatus === 'declined').length
  const maybe = guests.filter((g) => g.rsvpStatus === 'maybe').length
  const confirmPct = guests.length > 0 ? Math.round((confirmed / guests.length) * 100) : 0

  // Get events a guest is invited to
  const getGuestEvents = (guestId: string) => weddingEvents.filter((e) => e.guestIds.length === 0 || e.guestIds.includes(guestId))

  const filtered = guests.filter((g) => {
    const statusMatch = filter === 'all' || g.rsvpStatus === filter
    const sideMatch = sideFilter === 'all' || g.side === sideFilter
    // Event filter: show guests who are in the selected event's guestIds (or all if event has no specific list)
    let eventMatch = true
    if (eventFilter) {
      const evt = weddingEvents.find((e) => e.id === eventFilter)
      if (evt && evt.guestIds.length > 0) {
        eventMatch = evt.guestIds.includes(g.id)
      }
    }
    return statusMatch && sideMatch && eventMatch
  })

  const eventFilterOptions = weddingEvents.map((e) => ({
    value: e.id,
    label: `${e.icon} ${e.name}${e.guestIds.length > 0 ? ` (${e.guestIds.length})` : ' (all)'}`,
  }))

  const handleAdd = () => {
    if (!newGuest.firstName || !newGuest.lastName) {
      notifications.show({ title: 'Missing fields', message: 'First and last name are required', color: 'red' })
      return
    }
    addGuest({
      id: 'g-' + Date.now(),
      firstName: newGuest.firstName!,
      lastName: newGuest.lastName!,
      email: newGuest.email,
      phone: newGuest.phone,
      rsvpStatus: newGuest.rsvpStatus as Guest['rsvpStatus'] || 'invited',
      side: newGuest.side as Guest['side'] || 'both',
      mealPreference: newGuest.mealPreference,
      plusOne: newGuest.plusOne || false,
    })
    setModal(false)
    setNewGuest({ firstName: '', lastName: '', email: '', phone: '', rsvpStatus: 'invited', side: 'both', mealPreference: '', plusOne: false })
    notifications.show({ title: 'Guest added', message: `${newGuest.firstName} ${newGuest.lastName}`, color: 'green' })
  }

  const exportCSV = () => {
    const headers = ['First Name', 'Last Name', 'Email', 'Phone', 'RSVP', 'Side', 'Meal', 'Plus One']
    const rows = guests.map((g) => [g.firstName, g.lastName, g.email || '', g.phone || '', g.rsvpStatus, g.side, g.mealPreference || '', g.plusOne ? 'Yes' : 'No'])
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'guest-list.csv'; a.click()
    notifications.show({ title: 'Exported!', message: 'Guest list downloaded as CSV', color: 'green' })
  }

  return (
    <Box pb="xl">
      <Group justify="space-between" mb="xl">
        <Box>
          <Title order={2} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>Guest List</Title>
          <Text c="dimmed" size="sm">Manage your wedding guest list and RSVPs</Text>
        </Box>
        <Group gap="sm">
          <Button variant="light" color="roseGold" leftSection={<IconDownload size={16} />} onClick={exportCSV}>Export CSV</Button>
          <Button leftSection={<IconPlus size={16} />} onClick={() => setModal(true)} style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}>Add Guest</Button>
        </Group>
      </Group>

      {/* Stats */}
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md" mb="xl">
        {[
          { label: 'Total Guests', value: guests.length, color: '#C9956C' },
          { label: 'Confirmed', value: confirmed, color: '#6B9E78' },
          { label: 'Invited', value: invited, color: '#8B7355' },
          { label: 'Declined', value: declined, color: '#e03131' },
        ].map((s) => (
          <Card key={s.label} radius="xl" p="lg" style={{ border: '1px solid #f0ebe5', textAlign: 'center' }}>
            <Text size="2xl" fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", color: s.color, fontSize: 32 }}>{s.value}</Text>
            <Text size="xs" c="dimmed">{s.label}</Text>
          </Card>
        ))}
      </SimpleGrid>

      {/* RSVP Progress */}
      <Card radius="xl" p="xl" mb="xl" style={{ border: '1px solid #f0ebe5' }}>
        <Group justify="space-between" mb="sm">
          <Text fw={600} size="sm">RSVP Response Rate</Text>
          <Text size="sm" c="dimmed">{confirmed + declined + maybe} of {guests.length} responded</Text>
        </Group>
        <Progress.Root size="lg" radius="xl">
          <Progress.Section value={confirmPct} color="green" />
          <Progress.Section value={guests.length > 0 ? Math.round((maybe / guests.length) * 100) : 0} color="orange" />
          <Progress.Section value={guests.length > 0 ? Math.round((declined / guests.length) * 100) : 0} color="red" />
        </Progress.Root>
        <Group gap="lg" mt="sm">
          {[{ label: 'Confirmed', count: confirmed, color: 'green' }, { label: 'Maybe', count: maybe, color: 'orange' }, { label: 'Declined', count: declined, color: 'red' }, { label: 'Pending', count: invited, color: 'blue' }].map((s) => (
            <Group key={s.label} gap="xs">
              <Box w={10} h={10} style={{ borderRadius: 2, background: s.color === 'green' ? '#6B9E78' : s.color === 'orange' ? '#f08c00' : s.color === 'red' ? '#e03131' : '#228be6' }} />
              <Text size="xs" c="dimmed">{s.label}: {s.count}</Text>
            </Group>
          ))}
        </Group>
      </Card>

      {/* Filters */}
      <Group gap="sm" mb="lg" wrap="wrap">
        {(['all', 'confirmed', 'invited', 'declined', 'maybe'] as const).map((s) => (
          <Badge key={s} size="lg" variant={filter === s ? 'filled' : 'light'} color={s === 'all' ? 'roseGold' : rsvpColors[s as keyof typeof rsvpColors] || 'gray'} style={{ cursor: 'pointer', textTransform: 'capitalize' }} onClick={() => setFilter(s)}>
            {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </Badge>
        ))}
        <Select size="xs" placeholder="Side" data={[{ value: 'all', label: 'All Sides' }, { value: 'bride', label: "Bride's Side" }, { value: 'groom', label: "Groom's Side" }, { value: 'both', label: 'Both' }]} value={sideFilter} onChange={(v) => setSideFilter(v || 'all')} style={{ width: 150 }} radius="md" />
        {weddingEvents.length > 0 && (
          <Select size="xs" placeholder="🎪 Filter by Event" data={eventFilterOptions} value={eventFilter} onChange={setEventFilter} clearable style={{ width: 220 }} radius="md" leftSection={<IconConfetti size={14} />} />
        )}
      </Group>

      {/* Guest Table */}
      <Card radius="xl" p={0} style={{ border: '1px solid #f0ebe5', overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <Box p="xl" style={{ textAlign: 'center' }}>
            <Text size="xl" mb="xs">👥</Text>
            <Text fw={500}>No guests found</Text>
            <Text c="dimmed" size="sm">Add guests or change the filter</Text>
          </Box>
        ) : (
          <Table striped highlightOnHover>
            <Table.Thead style={{ background: '#fdf8f4' }}>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>Contact</Table.Th>
                <Table.Th>RSVP</Table.Th>
                <Table.Th>Side</Table.Th>
                <Table.Th>Meal</Table.Th>
                <Table.Th>+1</Table.Th>
                <Table.Th></Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {filtered.map((g) => (
                <Table.Tr key={g.id}>
                  <Table.Td>
                    <Text size="sm" fw={500}>{g.firstName} {g.lastName}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="xs" c="dimmed">{g.email || g.phone || '—'}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Select
                      size="xs"
                      value={g.rsvpStatus}
                      onChange={(v) => updateGuest(g.id, { rsvpStatus: v as Guest['rsvpStatus'] })}
                      data={[
                        { value: 'invited', label: 'Invited' },
                        { value: 'confirmed', label: 'Confirmed' },
                        { value: 'declined', label: 'Declined' },
                        { value: 'maybe', label: 'Maybe' },
                      ]}
                      styles={{ input: { color: rsvpColors[g.rsvpStatus] === 'green' ? '#6B9E78' : rsvpColors[g.rsvpStatus] === 'red' ? '#e03131' : undefined } }}
                      radius="md"
                      style={{ width: 120 }}
                    />
                  </Table.Td>
                  <Table.Td>
                    <Badge size="xs" variant="light" color="roseGold" tt="capitalize">{g.side}</Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="xs" c="dimmed">{g.mealPreference || '—'}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge size="xs" variant="light" color={g.plusOne ? 'green' : 'gray'}>{g.plusOne ? 'Yes' : 'No'}</Badge>
                  </Table.Td>
                  <Table.Td>
                    <ActionIcon size="sm" color="red" variant="subtle" onClick={() => { deleteGuest(g.id); notifications.show({ title: 'Guest removed', message: `${g.firstName} ${g.lastName}`, color: 'red' }) }}>
                      <IconTrash size={14} />
                    </ActionIcon>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Card>

      {/* Add Guest Modal */}
      <Modal opened={modal} onClose={() => setModal(false)} title={<Text fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20 }}>Add Guest</Text>} radius="xl" size="md">
        <Stack gap="md">
          <SimpleGrid cols={2} spacing="md">
            <TextInput label="First Name" placeholder="e.g. Rahul" value={newGuest.firstName} onChange={(e) => setNewGuest({ ...newGuest, firstName: e.target.value })} required />
            <TextInput label="Last Name" placeholder="e.g. Sharma" value={newGuest.lastName} onChange={(e) => setNewGuest({ ...newGuest, lastName: e.target.value })} required />
          </SimpleGrid>
          <TextInput label="Email" placeholder="guest@example.com" value={newGuest.email} onChange={(e) => setNewGuest({ ...newGuest, email: e.target.value })} />
          <TextInput label="Phone" placeholder="+91 98765 43210" value={newGuest.phone} onChange={(e) => setNewGuest({ ...newGuest, phone: e.target.value })} />
          <SimpleGrid cols={2} spacing="md">
            <Select label="RSVP Status" data={[{ value: 'invited', label: 'Invited' }, { value: 'confirmed', label: 'Confirmed' }, { value: 'declined', label: 'Declined' }, { value: 'maybe', label: 'Maybe' }]} value={newGuest.rsvpStatus} onChange={(v) => setNewGuest({ ...newGuest, rsvpStatus: v as Guest['rsvpStatus'] })} />
            <Select label="Side" data={[{ value: 'bride', label: "Bride's Side" }, { value: 'groom', label: "Groom's Side" }, { value: 'both', label: 'Both' }]} value={newGuest.side} onChange={(v) => setNewGuest({ ...newGuest, side: v as Guest['side'] })} />
          </SimpleGrid>
          <TextInput label="Meal Preference" placeholder="e.g. Veg, Non-veg, Vegan" value={newGuest.mealPreference} onChange={(e) => setNewGuest({ ...newGuest, mealPreference: e.target.value })} />
          <Select label="Plus One?" data={[{ value: 'false', label: 'No' }, { value: 'true', label: 'Yes' }]} value={newGuest.plusOne ? 'true' : 'false'} onChange={(v) => setNewGuest({ ...newGuest, plusOne: v === 'true' })} />
          <Group justify="flex-end" mt="sm">
            <Button variant="subtle" color="gray" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={handleAdd} style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}>Add Guest</Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  )
}
