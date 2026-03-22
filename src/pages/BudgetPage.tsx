import { useState } from 'react'
import {
  Box, Button, Card, Grid, Group, Modal, NumberInput, Paper,
  Progress, SimpleGrid, Stack, Text, Title, Badge, ThemeIcon,
  ActionIcon, Select, TextInput, Drawer, Divider, ScrollArea,
  RingProgress, Center, Tooltip,
} from '@mantine/core'
import { DonutChart } from '@mantine/charts'
import {
  IconWallet, IconPlus, IconEdit, IconCheck, IconX,
  IconTrendingUp, IconAlertTriangle, IconCreditCard,
  IconChevronRight, IconArrowLeft, IconReceipt, IconCalendar,
} from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'
import { useActiveWorkspace } from '../store/useWeddingStore'

export default function BudgetPage() {
  const { workspace, budgetCategories, payments, updateBudgetCategory, addPayment, updatePayment } = useActiveWorkspace()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState<number | string>(0)
  const [paymentModal, setPaymentModal] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [newPayment, setNewPayment] = useState<{
    vendorName: string; categoryId: string; amount: number; dueDate: string; notes: string; status: 'pending' | 'paid' | 'overdue'
  }>({
    vendorName: '', categoryId: '', amount: 0, dueDate: '', notes: '', status: 'pending',
  })

  const currency = workspace?.currency || '₹'
  const totalBudget = workspace?.totalBudget || 0
  const totalAllocated = budgetCategories.reduce((s, c) => s + c.allocated, 0)

  // Always derive spent from payments (source of truth) to stay in sync
  const spentByCategory = payments.reduce<Record<string, number>>((acc, p) => {
    if (p.categoryId) acc[p.categoryId] = (acc[p.categoryId] || 0) + p.amount
    return acc
  }, {})
  const categoriesWithSpent = budgetCategories.map((c) => ({
    ...c,
    spent: spentByCategory[c.id] ?? c.spent,
  }))
  const totalSpent = categoriesWithSpent.reduce((s, c) => s + c.spent, 0)
  const remaining = totalBudget - totalSpent
  const overallPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0

  const fmt = (n: number) => currency + n.toLocaleString('en-IN')

  const donutData = budgetCategories.map((c) => ({
    name: c.name,
    value: c.allocated,
    color: c.color,
  }))

  // Selected category detail
  const selectedCat = selectedCategory ? categoriesWithSpent.find((c) => c.id === selectedCategory) : null
  const categoryPayments = selectedCategory
    ? payments.filter((p) => p.categoryId === selectedCategory).sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime())
    : []
  const catPaidPayments = categoryPayments.filter((p) => p.status === 'paid')
  const catPendingPayments = categoryPayments.filter((p) => p.status === 'pending')
  const catOverduePayments = categoryPayments.filter((p) => p.status === 'overdue')

  const handleSaveEdit = (id: string) => {
    updateBudgetCategory(id, { allocated: Number(editValue) })
    setEditingId(null)
    notifications.show({ title: 'Budget updated', message: 'Category allocation saved', color: 'green' })
  }

  const handleAddPayment = () => {
    if (!newPayment.vendorName || !newPayment.amount || !newPayment.dueDate) {
      notifications.show({ title: 'Missing fields', message: 'Please fill all required fields', color: 'red' })
      return
    }
    addPayment({
      id: 'pay-' + Date.now(),
      ...newPayment,
      amount: Number(newPayment.amount),
    })
    setPaymentModal(false)
    setNewPayment({ vendorName: '', categoryId: '', amount: 0, dueDate: '', notes: '', status: 'pending' })
    notifications.show({ title: 'Payment added', message: 'Payment tracker updated', color: 'green' })
  }

  const openAddPaymentForCategory = (catId: string) => {
    setNewPayment({ vendorName: '', categoryId: catId, amount: 0, dueDate: '', notes: '', status: 'pending' })
    setPaymentModal(true)
  }

  return (
    <Box pb="xl">
      {/* Header */}
      <Group justify="space-between" mb="xl">
        <Box>
          <Title order={2} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>
            Budget Planner
          </Title>
          <Text c="dimmed" size="sm">Track and manage your wedding budget</Text>
        </Box>
        <Button
          leftSection={<IconPlus size={16} />}
          onClick={() => setPaymentModal(true)}
          style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}
        >
          Add Payment
        </Button>
      </Group>

      {/* Summary Cards */}
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md" mb="xl">
        {[
          { label: 'Total Budget', value: fmt(totalBudget), color: '#C9956C', icon: IconWallet },
          { label: 'Total Spent', value: fmt(totalSpent), color: '#8B7355', icon: IconTrendingUp },
          { label: 'Remaining', value: fmt(remaining), color: remaining < 0 ? '#e03131' : '#6B9E78', icon: IconCheck },
          { label: 'Budget Used', value: `${overallPct}%`, color: overallPct > 90 ? '#e03131' : '#C9956C', icon: IconAlertTriangle },
        ].map((s) => (
          <Card key={s.label} radius="xl" p="lg" style={{ border: '1px solid #f0ebe5' }}>
            <ThemeIcon size={36} radius="md" style={{ background: `${s.color}18` }} mb="xs">
              <s.icon size={18} style={{ color: s.color }} />
            </ThemeIcon>
            <Text size="xl" fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", color: s.color }}>
              {s.value}
            </Text>
            <Text size="xs" c="dimmed">{s.label}</Text>
          </Card>
        ))}
      </SimpleGrid>

      <Grid gutter="md">
        {/* Left: Categories */}
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5' }}>
            <Group justify="space-between" mb="lg">
              <Title order={4} style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Category Breakdown
              </Title>
              <Text size="xs" c="dimmed">Click a category for details →</Text>
            </Group>
            <Stack gap="md">
              {categoriesWithSpent.map((cat) => {
                const pct = cat.allocated > 0 ? Math.min(100, Math.round((cat.spent / cat.allocated) * 100)) : 0
                const isEditing = editingId === cat.id
                const isSelected = selectedCategory === cat.id
                const catPaymentCount = payments.filter((p) => p.categoryId === cat.id).length
                return (
                  <Paper
                    key={cat.id}
                    p="md"
                    radius="md"
                    style={{
                      border: isSelected ? `2px solid ${cat.color}` : '1px solid #f0ebe5',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      background: isSelected ? `${cat.color}08` : 'transparent',
                    }}
                    onClick={() => {
                      if (!isEditing) setSelectedCategory(isSelected ? null : cat.id)
                    }}
                  >
                    <Group justify="space-between" mb="sm">
                      <Group gap="sm">
                        <Text size="xl">{cat.icon}</Text>
                        <Box>
                          <Group gap="xs">
                            <Text fw={600} size="sm">{cat.name}</Text>
                            {catPaymentCount > 0 && (
                              <Badge size="xs" color="gray" variant="light">
                                {catPaymentCount} payment{catPaymentCount > 1 ? 's' : ''}
                              </Badge>
                            )}
                          </Group>
                          <Text size="xs" c="dimmed">
                            {fmt(cat.spent)} spent of {fmt(cat.allocated)} allocated
                            {cat.allocated > 0 && ` · ${fmt(cat.allocated - cat.spent)} left`}
                          </Text>
                        </Box>
                      </Group>
                      <Group gap="xs">
                        <Badge
                          size="sm"
                          color={pct > 90 ? 'red' : pct > 70 ? 'orange' : 'green'}
                          variant="light"
                        >
                          {pct}%
                        </Badge>
                        {isEditing ? (
                          <Group gap="xs" onClick={(e) => e.stopPropagation()}>
                            <NumberInput
                              size="xs"
                              value={editValue}
                              onChange={setEditValue}
                              prefix="₹ "
                              thousandSeparator=","
                              style={{ width: 140 }}
                            />
                            <ActionIcon size="sm" color="green" variant="light" onClick={() => handleSaveEdit(cat.id)}>
                              <IconCheck size={14} />
                            </ActionIcon>
                            <ActionIcon size="sm" color="red" variant="light" onClick={() => setEditingId(null)}>
                              <IconX size={14} />
                            </ActionIcon>
                          </Group>
                        ) : (
                          <Group gap={4}>
                            <ActionIcon
                              size="sm"
                              variant="subtle"
                              color="gray"
                              onClick={(e) => { e.stopPropagation(); setEditingId(cat.id); setEditValue(cat.allocated) }}
                            >
                              <IconEdit size={14} />
                            </ActionIcon>
                            <IconChevronRight
                              size={16}
                              style={{
                                color: isSelected ? cat.color : '#aaa',
                                transform: isSelected ? 'rotate(90deg)' : 'none',
                                transition: 'transform 0.2s',
                              }}
                            />
                          </Group>
                        )}
                      </Group>
                    </Group>
                    <Progress
                      value={pct}
                      color={pct > 90 ? 'red' : pct > 70 ? 'orange' : cat.color}
                      size="md"
                      radius="xl"
                    />

                    {/* Expanded Category Detail */}
                    {isSelected && (
                      <Box mt="md" pt="md" style={{ borderTop: '1px solid #f0ebe5' }} onClick={(e) => e.stopPropagation()}>
                        <Group justify="space-between" mb="sm">
                          <Text size="sm" fw={600} c="dimmed">Payment Details</Text>
                          <Button
                            size="xs"
                            variant="light"
                            color="roseGold"
                            leftSection={<IconPlus size={12} />}
                            onClick={() => openAddPaymentForCategory(cat.id)}
                          >
                            Add Payment
                          </Button>
                        </Group>

                        {/* Mini stats */}
                        <SimpleGrid cols={3} spacing="xs" mb="md">
                          <Paper p="xs" radius="sm" style={{ background: '#f0fdf4', textAlign: 'center' }}>
                            <Text size="xs" c="dimmed">Paid</Text>
                            <Text size="sm" fw={700} c="green">
                              {fmt(payments.filter((p) => p.categoryId === cat.id && p.status === 'paid').reduce((s, p) => s + p.amount, 0))}
                            </Text>
                          </Paper>
                          <Paper p="xs" radius="sm" style={{ background: '#fffbeb', textAlign: 'center' }}>
                            <Text size="xs" c="dimmed">Pending</Text>
                            <Text size="sm" fw={700} c="orange">
                              {fmt(payments.filter((p) => p.categoryId === cat.id && p.status === 'pending').reduce((s, p) => s + p.amount, 0))}
                            </Text>
                          </Paper>
                          <Paper p="xs" radius="sm" style={{ background: '#fef2f2', textAlign: 'center' }}>
                            <Text size="xs" c="dimmed">Overdue</Text>
                            <Text size="sm" fw={700} c="red">
                              {fmt(payments.filter((p) => p.categoryId === cat.id && p.status === 'overdue').reduce((s, p) => s + p.amount, 0))}
                            </Text>
                          </Paper>
                        </SimpleGrid>

                        {/* Payment list for this category */}
                        {categoryPayments.length === 0 ? (
                          <Paper p="md" radius="md" style={{ background: '#fdf8f4', textAlign: 'center' }}>
                            <IconReceipt size={24} color="#C9956C" style={{ opacity: 0.5 }} />
                            <Text size="sm" c="dimmed" mt="xs">No payments in this category yet</Text>
                            <Text size="xs" c="dimmed">Click "Add Payment" to track spending</Text>
                          </Paper>
                        ) : (
                          <Stack gap="xs">
                            {categoryPayments.map((p) => (
                              <Paper key={p.id} p="sm" radius="sm" style={{ border: '1px solid #f0ebe5' }}>
                                <Group justify="space-between" wrap="nowrap">
                                  <Box style={{ flex: 1, minWidth: 0 }}>
                                    <Text size="sm" fw={500} truncate>{p.vendorName}</Text>
                                    <Group gap="xs">
                                      <IconCalendar size={12} color="#999" />
                                      <Text size="xs" c="dimmed">
                                        {new Date(p.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                      </Text>
                                      {p.notes && (
                                        <Tooltip label={p.notes}>
                                          <Text size="xs" c="dimmed" truncate style={{ maxWidth: 120 }}>· {p.notes}</Text>
                                        </Tooltip>
                                      )}
                                    </Group>
                                  </Box>
                                  <Stack gap={2} align="flex-end" style={{ flexShrink: 0 }}>
                                    <Text size="sm" fw={700}>{fmt(p.amount)}</Text>
                                    <Badge
                                      size="xs"
                                      color={p.status === 'paid' ? 'green' : p.status === 'overdue' ? 'red' : 'orange'}
                                      variant="light"
                                    >
                                      {p.status}
                                    </Badge>
                                  </Stack>
                                </Group>
                              </Paper>
                            ))}
                          </Stack>
                        )}
                      </Box>
                    )}
                  </Paper>
                )
              })}
            </Stack>
          </Card>
        </Grid.Col>

        {/* Right: Chart + Payments */}
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Stack gap="md">
            {/* Donut Chart */}
            <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5' }}>
              <Title order={4} mb="md" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Allocation Chart
              </Title>
              <DonutChart
                data={donutData}
                size={180}
                thickness={28}
                mx="auto"
                tooltipDataSource="segment"
                withLabelsLine={false}
              />
              <Stack gap={4} mt="md">
                {budgetCategories.map((c) => (
                  <Group
                    key={c.id}
                    justify="space-between"
                    style={{ cursor: 'pointer', padding: '2px 4px', borderRadius: 4 }}
                    onClick={() => setSelectedCategory(selectedCategory === c.id ? null : c.id)}
                  >
                    <Group gap="xs">
                      <Box w={10} h={10} style={{ borderRadius: 2, background: c.color, flexShrink: 0 }} />
                      <Text size="xs" fw={selectedCategory === c.id ? 600 : 400}>{c.name}</Text>
                    </Group>
                    <Text size="xs" c="dimmed">
                      {totalAllocated > 0 ? Math.round((c.allocated / totalAllocated) * 100) : 0}%
                    </Text>
                  </Group>
                ))}
              </Stack>
            </Card>

            {/* Recent Payments */}
            <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5' }}>
              <Title order={4} mb="md" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Recent Payments
              </Title>
              {payments.length === 0 ? (
                <Text c="dimmed" size="sm" ta="center" py="md">No payments tracked yet</Text>
              ) : (
                <Stack gap="xs">
                  {payments.slice(0, 6).map((p) => {
                    const cat = budgetCategories.find((c) => c.id === p.categoryId)
                    return (
                      <Paper
                        key={p.id}
                        p="sm"
                        radius="md"
                        style={{
                          border: '1px solid #f0ebe5',
                          cursor: 'pointer',
                          background: selectedCategory === p.categoryId ? `${cat?.color || '#C9956C'}08` : 'transparent',
                        }}
                        onClick={() => p.categoryId && setSelectedCategory(p.categoryId)}
                      >
                        <Group justify="space-between" wrap="nowrap">
                          <Box style={{ minWidth: 0 }}>
                            <Text size="sm" fw={500} truncate>{p.vendorName}</Text>
                            <Group gap={4}>
                              {cat && <Text size="xs">{cat.icon}</Text>}
                              <Text size="xs" c="dimmed">{cat?.name || 'Uncategorized'}</Text>
                            </Group>
                          </Box>
                          <Stack gap={2} align="flex-end" style={{ flexShrink: 0 }}>
                            <Text size="sm" fw={600}>{fmt(p.amount)}</Text>
                            <Badge
                              size="xs"
                              color={p.status === 'paid' ? 'green' : p.status === 'overdue' ? 'red' : 'orange'}
                              variant="light"
                            >
                              {p.status}
                            </Badge>
                          </Stack>
                        </Group>
                      </Paper>
                    )
                  })}
                </Stack>
              )}
            </Card>

            {/* Budget Health */}
            <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5' }}>
              <Title order={4} mb="md" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Budget Health
              </Title>
              <Center>
                <RingProgress
                  size={120}
                  thickness={12}
                  roundCaps
                  sections={[
                    { value: Math.min(overallPct, 100), color: overallPct > 90 ? 'red' : overallPct > 70 ? 'orange' : '#6B9E78' },
                  ]}
                  label={
                    <Center>
                      <Stack gap={0} align="center">
                        <Text size="lg" fw={700}>{overallPct}%</Text>
                        <Text size="xs" c="dimmed">used</Text>
                      </Stack>
                    </Center>
                  }
                />
              </Center>
              <Stack gap="xs" mt="md">
                <Group justify="space-between">
                  <Text size="xs" c="dimmed">Unallocated</Text>
                  <Text size="xs" fw={500}>{fmt(Math.max(0, totalBudget - totalAllocated))}</Text>
                </Group>
                <Group justify="space-between">
                  <Text size="xs" c="dimmed">Over-budget categories</Text>
                  <Text size="xs" fw={500} c="red">
                    {categoriesWithSpent.filter((c) => c.allocated > 0 && c.spent > c.allocated).length}
                  </Text>
                </Group>
                <Group justify="space-between">
                  <Text size="xs" c="dimmed">Total payments</Text>
                  <Text size="xs" fw={500}>{payments.length}</Text>
                </Group>
              </Stack>
            </Card>
          </Stack>
        </Grid.Col>
      </Grid>

      {/* Add Payment Modal */}
      <Modal
        opened={paymentModal}
        onClose={() => setPaymentModal(false)}
        title={<Text fw={700} style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20 }}>Add Payment</Text>}
        radius="xl"
        size="md"
      >
        <Stack gap="md">
          <TextInput
            label="Vendor / Description"
            placeholder="e.g. Venue deposit"
            value={newPayment.vendorName}
            onChange={(e) => setNewPayment({ ...newPayment, vendorName: e.target.value })}
            required
          />
          <Select
            label="Category"
            placeholder="Select category"
            data={budgetCategories.map((c) => ({ value: c.id, label: `${c.icon} ${c.name}` }))}
            value={newPayment.categoryId}
            onChange={(v) => setNewPayment({ ...newPayment, categoryId: v || '' })}
          />
          <NumberInput
            label={`Amount (${currency})`}
            placeholder="e.g. 50000"
            value={newPayment.amount}
            onChange={(v) => setNewPayment({ ...newPayment, amount: Number(v) })}
            prefix={`${currency} `}
            thousandSeparator=","
            required
          />
          <TextInput
            label="Due Date"
            type="date"
            value={newPayment.dueDate}
            onChange={(e) => setNewPayment({ ...newPayment, dueDate: e.target.value })}
            required
          />
          <Select
            label="Status"
            data={[
              { value: 'pending', label: '⏳ Pending' },
              { value: 'paid', label: '✅ Paid' },
              { value: 'overdue', label: '🔴 Overdue' },
            ]}
            value={newPayment.status}
            onChange={(v) => { if (v === 'paid' || v === 'pending' || v === 'overdue') setNewPayment({ ...newPayment, status: v }) }}
          />
          <TextInput
            label="Notes (optional)"
            placeholder="Any additional notes"
            value={newPayment.notes}
            onChange={(e) => setNewPayment({ ...newPayment, notes: e.target.value })}
          />
          <Group justify="flex-end" mt="sm">
            <Button variant="subtle" color="gray" onClick={() => setPaymentModal(false)}>Cancel</Button>
            <Button
              onClick={handleAddPayment}
              style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}
            >
              Add Payment
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  )
}
