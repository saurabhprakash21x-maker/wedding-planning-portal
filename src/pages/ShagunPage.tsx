import { useState } from 'react'
import {
  Box, Button, Card, Group, Stack, Text, Title, Badge, ActionIcon,
  TextInput, Modal, SimpleGrid, Paper, Select, Textarea, NumberInput,
  ThemeIcon, SegmentedControl, Table, Tooltip,
} from '@mantine/core'
import {
  IconPlus, IconEdit, IconTrash, IconGift, IconCash, IconDiamond,
  IconSearch, IconArrowUp, IconArrowDown, IconFilter,
} from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'
import { useActiveWorkspace, type ShagunGift } from '../store/useWeddingStore'

const TYPE_CONFIG = {
  cash: { label: 'Cash / Shagun', icon: '💵', color: '#2f9e44' },
  gift: { label: 'Gift', icon: '🎁', color: '#339af0' },
  gold: { label: 'Gold / Jewellery', icon: '💍', color: '#f59f00' },
  other: { label: 'Other', icon: '✨', color: '#868e96' },
}

export default function ShagunPage() {
  const { workspace, shagunGifts, guests, weddingEvents, addShagunGift, updateShagunGift, deleteShagunGift } = useActiveWorkspace()
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<ShagunGift | null>(null)
  const [search, setSearch] = useState('')
  const [filterDir, setFilterDir] = useState<string>('all')
  const [filterType, setFilterType] = useState<string | null>(null)
  const [filterEvent, setFilterEvent] = useState<string | null>(null)
  const [form, setForm] = useState({
    guestName: '', type: 'cash' as ShagunGift['type'], amount: 0,
    description: '', side: 'both' as ShagunGift['side'],
    direction: 'received' as ShagunGift['direction'], date: new Date().toISOString().split('T')[0],
    eventId: '', notes: '',
  })

  const currency = workspace?.currency || '₹'
  const fmt = (n: number) => currency + n.toLocaleString('en-IN')

  const filtered = shagunGifts.filter((g) => {
    if (search && !g.guestName.toLowerCase().includes(search.toLowerCase()) && !g.description.toLowerCase().includes(search.toLowerCase())) return false
    if (filterDir !== 'all' && g.direction !== filterDir) return false
    if (filterType && g.type !== filterType) return false
    if (filterEvent && g.eventId !== filterEvent) return false
    return true
  })

  const totalReceived = shagunGifts.filter((g) => g.direction === 'received' && g.amount).reduce((s, g) => s + (g.amount || 0), 0)
  const totalGiven = shagunGifts.filter((g) => g.direction === 'given' && g.amount).reduce((s, g) => s + (g.amount || 0), 0)
  const cashReceived = shagunGifts.filter((g) => g.direction === 'received' && g.type === 'cash').reduce((s, g) => s + (g.amount || 0), 0)
  const goldReceived = shagunGifts.filter((g) => g.direction === 'received' && g.type === 'gold').reduce((s, g) => s + (g.amount || 0), 0)
  const giftCount = shagunGifts.filter((g) => g.direction === 'received' && g.type === 'gift').length

  const handleSave = () => {
    if (!form.guestName) { notifications.show({ title: 'Name required', message: 'Enter guest/family name', color: 'red' }); return }
    if (editing) {
      updateShagunGift(editing.id, { ...form, amount: Number(form.amount) || undefined })
      notifications.show({ title: 'Updated', message: 'Shagun record updated', color: 'green' })
    } else {
      addShagunGift({ id: `sg-${Date.now()}`, ...form, amount: Number(form.amount) || undefined })
      notifications.show({ title: 'Added!', message: `${form.direction === 'received' ? 'Received' : 'Given'} shagun recorded`, color: 'green' })
    }
    setModal(false)
    setEditing(null)
    setForm({ guestName: '', type: 'cash', amount: 0, description: '', side: 'both', direction: 'received', date: new Date().toISOString().split('T')[0], eventId: '', notes: '' })
  }

  const openEdit = (g: ShagunGift) => {
    setEditing(g)
    setForm({ guestName: g.guestName, type: g.type, amount: g.amount || 0, description: g.description, side: g.side, direction: g.direction, date: g.date, eventId: g.eventId || '', notes: g.notes || '' })
    setModal(true)
  }

  return (
    <Box pb="xl">
      <Group justify="space-between" mb="xl">
        <Box>
          <Title order={2} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>Shagun & Gifts</Title>
          <Text c="dimmed" size="sm">Track shagun received & gifts given</Text>
        </Box>
        <Button leftSection={<IconPlus size={16} />} onClick={() => { setEditing(null); setForm({ guestName: '', type: 'cash', amount: 0, description: '', side: 'both', direction: 'received', date: new Date().toISOString().split('T')[0], eventId: '', notes: '' }); setModal(true) }} style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}>Add Entry</Button>
      </Group>

      {/* Summary Cards */}
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md" mb="xl">
        <Card radius="xl" p="lg" style={{ border: '1px solid #f0ebe5', background: 'linear-gradient(135deg, rgba(47,158,68,0.05), rgba(47,158,68,0.02))' }}>
          <Group gap="xs" mb="xs"><IconArrowDown size={16} color="#2f9e44" /><Text size="xs" c="dimmed">Total Received</Text></Group>
          <Text size="xl" fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2f9e44' }}>{fmt(totalReceived)}</Text>
          <Text size="xs" c="dimmed">{shagunGifts.filter((g) => g.direction === 'received').length} entries</Text>
        </Card>
        <Card radius="xl" p="lg" style={{ border: '1px solid #f0ebe5', background: 'linear-gradient(135deg, rgba(224,49,49,0.05), rgba(224,49,49,0.02))' }}>
          <Group gap="xs" mb="xs"><IconArrowUp size={16} color="#e03131" /><Text size="xs" c="dimmed">Total Given</Text></Group>
          <Text size="xl" fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#e03131' }}>{fmt(totalGiven)}</Text>
          <Text size="xs" c="dimmed">{shagunGifts.filter((g) => g.direction === 'given').length} entries</Text>
        </Card>
        <Card radius="xl" p="lg" style={{ border: '1px solid #f0ebe5' }}>
          <Group gap="xs" mb="xs"><Text size="sm">💵</Text><Text size="xs" c="dimmed">Cash Shagun</Text></Group>
          <Text size="xl" fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#C9956C' }}>{fmt(cashReceived)}</Text>
        </Card>
        <Card radius="xl" p="lg" style={{ border: '1px solid #f0ebe5' }}>
          <Group gap="xs" mb="xs"><Text size="sm">💍</Text><Text size="xs" c="dimmed">Gold / Jewellery</Text></Group>
          <Text size="xl" fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#f59f00' }}>{fmt(goldReceived)}</Text>
          <Text size="xs" c="dimmed">{giftCount} gifts received</Text>
        </Card>
      </SimpleGrid>

      {/* Net Balance */}
      <Card radius="xl" p="md" mb="xl" style={{ border: '1px solid #f0ebe5', background: totalReceived - totalGiven >= 0 ? 'rgba(47,158,68,0.04)' : 'rgba(224,49,49,0.04)' }}>
        <Group justify="center" gap="md">
          <Text size="sm" fw={500}>Net Balance:</Text>
          <Text size="lg" fw={700} c={totalReceived - totalGiven >= 0 ? 'green' : 'red'}>
            {totalReceived - totalGiven >= 0 ? '+' : ''}{fmt(totalReceived - totalGiven)}
          </Text>
        </Group>
      </Card>

      {/* Filters */}
      <Group mb="md" gap="sm">
        <TextInput placeholder="Search by name..." leftSection={<IconSearch size={14} />} value={search} onChange={(e) => setSearch(e.target.value)} radius="md" style={{ width: 220 }} />
        <SegmentedControl value={filterDir} onChange={setFilterDir} data={[{ value: 'all', label: 'All' }, { value: 'received', label: '↓ Received' }, { value: 'given', label: '↑ Given' }]} radius="md" size="xs" />
        <Select placeholder="Type" data={Object.entries(TYPE_CONFIG).map(([k, v]) => ({ value: k, label: `${v.icon} ${v.label}` }))} value={filterType} onChange={setFilterType} clearable radius="md" style={{ width: 160 }} />
        {weddingEvents.length > 0 && (
          <Select placeholder="🎪 Event" data={weddingEvents.map((e) => ({ value: e.id, label: `${e.icon} ${e.name}` }))} value={filterEvent} onChange={setFilterEvent} clearable radius="md" style={{ width: 200 }} />
        )}
      </Group>

      {/* Empty state */}
      {shagunGifts.length === 0 && (
        <Card radius="xl" p="xl" style={{ border: '2px dashed rgba(201,149,108,0.4)', background: 'rgba(201,149,108,0.04)', textAlign: 'center' }}>
          <Stack align="center" gap="md">
            <Text size="3rem">🎁</Text>
            <Title order={3} style={{ fontFamily: "'Cormorant Garamond', serif" }}>No shagun records yet</Title>
            <Text c="dimmed" size="sm" maw={400}>Track cash envelopes (shagun), gifts, gold & jewellery received from guests, and gifts given to in-laws.</Text>
            <Button size="lg" leftSection={<IconPlus size={18} />} onClick={() => setModal(true)} style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}>Add First Entry</Button>
          </Stack>
        </Card>
      )}

      {/* Table */}
      {filtered.length > 0 && (
        <Card radius="xl" p="md" style={{ border: '1px solid #f0ebe5' }}>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Type</Table.Th>
                <Table.Th>Name</Table.Th>
                <Table.Th>Description</Table.Th>
                <Table.Th>Side</Table.Th>
                <Table.Th>Amount</Table.Th>
                <Table.Th>Date</Table.Th>
                <Table.Th>Direction</Table.Th>
                <Table.Th></Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((g) => {
                const tc = TYPE_CONFIG[g.type]
                return (
                  <Table.Tr key={g.id}>
                    <Table.Td><Tooltip label={tc.label}><Text size="lg">{tc.icon}</Text></Tooltip></Table.Td>
                    <Table.Td><Text size="sm" fw={500}>{g.guestName}</Text></Table.Td>
                    <Table.Td><Text size="sm" c="dimmed" truncate style={{ maxWidth: 200 }}>{g.description || '—'}</Text></Table.Td>
                    <Table.Td><Badge size="xs" variant="light" color={g.side === 'bride' ? 'pink' : g.side === 'groom' ? 'blue' : 'gray'} tt="capitalize">{g.side}</Badge></Table.Td>
                    <Table.Td><Text size="sm" fw={600} c={g.direction === 'received' ? 'green' : 'red'}>{g.amount ? fmt(g.amount) : '—'}</Text></Table.Td>
                    <Table.Td><Text size="xs" c="dimmed">{new Date(g.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</Text></Table.Td>
                    <Table.Td><Badge size="xs" color={g.direction === 'received' ? 'green' : 'red'} variant="light">{g.direction === 'received' ? '↓ Received' : '↑ Given'}</Badge></Table.Td>
                    <Table.Td>
                      <Group gap={4}>
                        <ActionIcon size="sm" variant="subtle" color="gray" onClick={() => openEdit(g)}><IconEdit size={14} /></ActionIcon>
                        <ActionIcon size="sm" variant="subtle" color="red" onClick={() => { deleteShagunGift(g.id); notifications.show({ title: 'Deleted', message: 'Entry removed', color: 'red' }) }}><IconTrash size={14} /></ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                )
              })}
            </Table.Tbody>
          </Table>
        </Card>
      )}

      {/* Modal */}
      <Modal opened={modal} onClose={() => { setModal(false); setEditing(null) }} title={<Text fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20 }}>{editing ? 'Edit Entry' : 'Add Shagun / Gift'}</Text>} radius="xl" size="lg">
        <Stack gap="md">
          <SegmentedControl fullWidth value={form.direction} onChange={(v) => setForm({ ...form, direction: v as ShagunGift['direction'] })} data={[{ value: 'received', label: '↓ Received' }, { value: 'given', label: '↑ Given' }]} color={form.direction === 'received' ? 'green' : 'red'} />
          <TextInput label="Guest / Family Name" placeholder="e.g. Sharma Parivar" value={form.guestName} onChange={(e) => setForm({ ...form, guestName: e.target.value })} required />
          <SimpleGrid cols={2}>
            <Select label="Type" data={Object.entries(TYPE_CONFIG).map(([k, v]) => ({ value: k, label: `${v.icon} ${v.label}` }))} value={form.type} onChange={(v) => { if (v) setForm({ ...form, type: v as ShagunGift['type'] }) }} />
            <Select label="Side" data={[{ value: 'bride', label: '👰 Bride\'s Side' }, { value: 'groom', label: '🤵 Groom\'s Side' }, { value: 'both', label: '💑 Both' }]} value={form.side} onChange={(v) => { if (v) setForm({ ...form, side: v as ShagunGift['side'] }) }} />
          </SimpleGrid>
          <SimpleGrid cols={2}>
            <NumberInput label={`Amount (${currency})`} placeholder="e.g. 11000" value={form.amount} onChange={(v) => setForm({ ...form, amount: Number(v) })} prefix={`${currency} `} thousandSeparator="," />
            <TextInput label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </SimpleGrid>
          <TextInput label="Description" placeholder="e.g. Gold necklace set, Cash envelope" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          {weddingEvents.length > 0 && (
            <Select label="Event" placeholder="Which event?" data={weddingEvents.map((e) => ({ value: e.id, label: `${e.icon} ${e.name}` }))} value={form.eventId} onChange={(v) => setForm({ ...form, eventId: v || '' })} clearable />
          )}
          <Textarea label="Notes" placeholder="Any additional notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} minRows={2} />
          <Group justify="flex-end" mt="sm">
            <Button variant="subtle" color="gray" onClick={() => { setModal(false); setEditing(null) }}>Cancel</Button>
            <Button onClick={handleSave} style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}>{editing ? 'Save' : 'Add Entry'}</Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  )
}
