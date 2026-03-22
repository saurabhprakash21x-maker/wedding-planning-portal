import { useState } from 'react'
import {
  Box, Button, Card, Group, Modal, Paper, Stack, Text, Title,
  Badge, Textarea, ThemeIcon, SimpleGrid,
} from '@mantine/core'
import { IconCheck, IconX, IconClipboardCheck, IconClock } from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'
import { useActiveWorkspace, Approval } from '../store/useWeddingStore'

const categoryColors: Record<string, string> = {
  Catering: '#6B9E78', Decoration: '#C9956C', Photography: '#8B7355',
  Music: '#d09468', Venue: '#98c4a5', Attire: '#dfb797',
}

export default function ApprovalsPage() {
  const { approvals, updateApproval } = useActiveWorkspace()
  const [selected, setSelected] = useState<Approval | null>(null)
  const [comment, setComment] = useState('')
  const [action, setAction] = useState<'approved' | 'rejected' | null>(null)

  const pending = approvals.filter((a) => a.status === 'pending')
  const decided = approvals.filter((a) => a.status !== 'pending')

  const handleDecide = () => {
    if (!selected || !action) return
    updateApproval(selected.id, {
      status: action,
      comments: comment,
      decidedAt: new Date().toISOString(),
    })
    notifications.show({
      title: action === 'approved' ? 'Approved ✓' : 'Rejected ✗',
      message: selected.title,
      color: action === 'approved' ? 'green' : 'red',
    })
    setSelected(null)
    setComment('')
    setAction(null)
  }

  const formatDate = (ts: string) =>
    new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

  return (
    <Box pb="xl">
      <Group justify="space-between" mb="xl">
        <Box>
          <Title order={2} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>Approvals</Title>
          <Text c="dimmed" size="sm">Review and approve key wedding decisions</Text>
        </Box>
        {pending.length > 0 && (
          <Badge size="lg" color="orange" variant="light" leftSection={<IconClock size={12} />}>
            {pending.length} Pending
          </Badge>
        )}
      </Group>

      {/* Summary */}
      <SimpleGrid cols={3} spacing="md" mb="xl">
        {[
          { label: 'Pending', count: pending.length, color: 'orange' },
          { label: 'Approved', count: approvals.filter((a) => a.status === 'approved').length, color: 'green' },
          { label: 'Rejected', count: approvals.filter((a) => a.status === 'rejected').length, color: 'red' },
        ].map((s) => (
          <Card key={s.label} radius="xl" p="lg" style={{ border: '1px solid #f0ebe5', textAlign: 'center' }}>
            <Text size="2xl" fw={700} c={s.color} style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32 }}>{s.count}</Text>
            <Text size="xs" c="dimmed">{s.label}</Text>
          </Card>
        ))}
      </SimpleGrid>

      {/* Pending Approvals */}
      {pending.length > 0 && (
        <Box mb="xl">
          <Text fw={600} size="sm" mb="md" style={{ color: '#f08c00' }}>⏳ Awaiting Your Decision</Text>
          <Stack gap="md">
            {pending.map((approval) => (
              <Paper
                key={approval.id}
                p="lg"
                radius="xl"
                style={{
                  border: '1px solid rgba(255,165,0,0.3)',
                  background: 'rgba(255,165,0,0.03)',
                  cursor: 'pointer',
                }}
                onClick={() => { setSelected(approval); setAction(null); setComment('') }}
              >
                <Group justify="space-between" wrap="nowrap">
                  <Group gap="md" wrap="nowrap">
                    <ThemeIcon size={44} radius="md" color="orange" variant="light">
                      <IconClipboardCheck size={22} />
                    </ThemeIcon>
                    <Box>
                      <Text fw={600} size="sm">{approval.title}</Text>
                      <Text size="xs" c="dimmed" lineClamp={2} mt={2}>{approval.description}</Text>
                      <Group gap="xs" mt={6}>
                        <Badge size="xs" color={categoryColors[approval.category] ? 'roseGold' : 'gray'} variant="light">
                          {approval.category}
                        </Badge>
                        <Text size="xs" c="dimmed">From: {approval.requestedBy}</Text>
                        <Text size="xs" c="dimmed">· {formatDate(approval.requestedAt)}</Text>
                      </Group>
                    </Box>
                  </Group>
                  <Group gap="xs">
                    <Button
                      size="xs"
                      color="green"
                      variant="light"
                      leftSection={<IconCheck size={14} />}
                      onClick={(e) => { e.stopPropagation(); setSelected(approval); setAction('approved') }}
                    >
                      Approve
                    </Button>
                    <Button
                      size="xs"
                      color="red"
                      variant="light"
                      leftSection={<IconX size={14} />}
                      onClick={(e) => { e.stopPropagation(); setSelected(approval); setAction('rejected') }}
                    >
                      Reject
                    </Button>
                  </Group>
                </Group>
              </Paper>
            ))}
          </Stack>
        </Box>
      )}

      {/* Decided */}
      {decided.length > 0 && (
        <Box>
          <Text fw={600} size="sm" mb="md" c="dimmed">✓ Decided</Text>
          <Stack gap="sm">
            {decided.map((approval) => (
              <Paper key={approval.id} p="md" radius="lg" style={{ border: '1px solid #f0ebe5', opacity: 0.8 }}>
                <Group justify="space-between">
                  <Box>
                    <Text fw={500} size="sm">{approval.title}</Text>
                    <Group gap="xs" mt={4}>
                      <Badge size="xs" variant="light" color="roseGold">{approval.category}</Badge>
                      <Text size="xs" c="dimmed">From: {approval.requestedBy}</Text>
                      {approval.decidedAt && <Text size="xs" c="dimmed">· {formatDate(approval.decidedAt)}</Text>}
                    </Group>
                    {approval.comments && <Text size="xs" c="dimmed" mt={4} fs="italic">"{approval.comments}"</Text>}
                  </Box>
                  <Badge
                    size="md"
                    color={approval.status === 'approved' ? 'green' : 'red'}
                    variant="light"
                    leftSection={approval.status === 'approved' ? <IconCheck size={12} /> : <IconX size={12} />}
                  >
                    {approval.status === 'approved' ? 'Approved' : 'Rejected'}
                  </Badge>
                </Group>
              </Paper>
            ))}
          </Stack>
        </Box>
      )}

      {approvals.length === 0 && (
        <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5', textAlign: 'center' }}>
          <Text size="xl" mb="xs">✅</Text>
          <Text fw={500}>No approvals needed</Text>
          <Text c="dimmed" size="sm">Approval requests from vendors and planners will appear here</Text>
        </Card>
      )}

      {/* Decision Modal */}
      <Modal
        opened={!!selected && !!action}
        onClose={() => { setSelected(null); setAction(null); setComment('') }}
        title={
          <Group gap="xs">
            {action === 'approved'
              ? <IconCheck size={18} color="green" />
              : <IconX size={18} color="red" />}
            <Text fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20 }}>
              {action === 'approved' ? 'Approve' : 'Reject'}: {selected?.title}
            </Text>
          </Group>
        }
        radius="xl"
        size="md"
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">{selected?.description}</Text>
          <Textarea
            label="Comments (optional)"
            placeholder={action === 'approved' ? 'Any notes for the vendor...' : 'Reason for rejection...'}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
          />
          <Group justify="flex-end">
            <Button variant="subtle" color="gray" onClick={() => { setSelected(null); setAction(null) }}>Cancel</Button>
            <Button
              color={action === 'approved' ? 'green' : 'red'}
              leftSection={action === 'approved' ? <IconCheck size={16} /> : <IconX size={16} />}
              onClick={handleDecide}
            >
              Confirm {action === 'approved' ? 'Approval' : 'Rejection'}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  )
}
