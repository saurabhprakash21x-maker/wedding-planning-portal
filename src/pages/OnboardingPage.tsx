import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box, Button, Card, Center, Group, Stack, Text, TextInput,
  Title, Stepper, NumberInput, MultiSelect, Textarea, Badge,
  SimpleGrid, Paper, ActionIcon, Select,
} from '@mantine/core'
import { DatePickerInput } from '@mantine/dates'
import {
  IconHeart, IconMapPin, IconUsers, IconWallet, IconStar,
  IconCheck, IconArrowRight, IconArrowLeft, IconPlus, IconX,
} from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'
import { useActiveWorkspace, type WeddingType } from '../store/useWeddingStore'

const WEDDING_TYPE_OPTIONS = [
  { value: 'north_indian', label: '🕉️ North Indian (Hindu)' },
  { value: 'south_indian', label: '🕉️ South Indian' },
  { value: 'punjabi', label: '🪯 Punjabi' },
  { value: 'bengali', label: '🪷 Bengali' },
  { value: 'gujarati', label: '💃 Gujarati' },
  { value: 'marathi', label: '🏵️ Marathi' },
  { value: 'muslim', label: '☪️ Muslim' },
  { value: 'sikh', label: '🪯 Sikh' },
  { value: 'christian', label: '⛪ Christian' },
  { value: 'other', label: '✨ Other / Mixed' },
]

const PRIORITY_OPTIONS = [
  'Photography', 'Videography', 'Venue', 'Catering', 'Decoration',
  'Music & DJ', 'Attire', 'Honeymoon', 'Invitations', 'Cake',
]

const BUDGET_CATEGORIES = [
  { id: 'cat-1', name: 'Venue', icon: '🏛️', defaultPct: 30, color: '#C9956C' },
  { id: 'cat-2', name: 'Catering', icon: '🍽️', defaultPct: 20, color: '#6B9E78' },
  { id: 'cat-3', name: 'Photography', icon: '📸', defaultPct: 8, color: '#8B7355' },
  { id: 'cat-4', name: 'Decoration', icon: '🌸', defaultPct: 10, color: '#E8D5C4' },
  { id: 'cat-5', name: 'Music & DJ', icon: '🎵', defaultPct: 4, color: '#d09468' },
  { id: 'cat-6', name: 'Attire', icon: '👗', defaultPct: 6, color: '#98c4a5' },
  { id: 'cat-7', name: 'Invitations', icon: '💌', defaultPct: 1, color: '#dfb797' },
  { id: 'cat-8', name: 'Honeymoon', icon: '✈️', defaultPct: 11, color: '#79b289' },
  { id: 'cat-9', name: 'Miscellaneous', icon: '✨', defaultPct: 10, color: '#b77a4d' },
]

export default function OnboardingPage() {
  const navigate = useNavigate()
  const { setWorkspace, setBudgetCategories, completeOnboarding, addMember, addTask, currentUser } = useActiveWorkspace()
  const [active, setActive] = useState(0)

  // Step 1: Wedding Details
  const [coupleName1, setCoupleName1] = useState('')
  const [coupleName2, setCoupleName2] = useState('')
  const [weddingDate, setWeddingDate] = useState<Date | null>(null)
  const [location, setLocation] = useState('')
  const [venue, setVenue] = useState('')
  const [guestCount, setGuestCount] = useState<number | string>(100)
  const [weddingType, setWeddingType] = useState<WeddingType>('north_indian')

  // Step 2: Budget
  const [totalBudget, setTotalBudget] = useState<number | string>(2000000)
  const [priorities, setPriorities] = useState<string[]>(['Photography', 'Venue', 'Catering'])

  // Step 3: Invite
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<'planner' | 'family'>('planner')
  const [invites, setInvites] = useState<{ email: string; role: string }[]>([])

  const totalAllocated = BUDGET_CATEGORIES.reduce((sum, c) => sum + c.defaultPct, 0)

  const handleAddInvite = () => {
    if (!inviteEmail) return
    setInvites([...invites, { email: inviteEmail, role: inviteRole }])
    setInviteEmail('')
  }

  // Helper: offset a date by days
  const offsetDate = (base: Date, days: number) => {
    const d = new Date(base)
    d.setDate(d.getDate() + days)
    return d.toISOString().split('T')[0]
  }

  const generateStarterTasks = () => {
    const wd = weddingDate || new Date(Date.now() + 365 * 86400000) // default 1 year out
    const now = new Date()
    const daysUntil = Math.max(30, Math.round((wd.getTime() - now.getTime()) / 86400000))
    const guests = Number(guestCount) || 100
    const venueName = venue || 'your venue'
    const loc = location || 'your city'

    // Core tasks every wedding needs — due dates spread relative to wedding date
    const coreTasks: { title: string; desc: string; cat: string; priority: 'high' | 'medium' | 'low'; daysBefore: number }[] = [
      // Venue
      { title: 'Research and shortlist venues', desc: `Find 3-5 venues in ${loc} that fit your guest count of ${guests}`, cat: 'Venue', priority: 'high', daysBefore: Math.min(daysUntil - 7, 300) },
      { title: 'Visit shortlisted venues', desc: 'Schedule site visits and compare pricing, capacity, and amenities', cat: 'Venue', priority: 'high', daysBefore: Math.min(daysUntil - 14, 270) },
      { title: 'Book and sign venue contract', desc: `Finalize booking with ${venueName} and pay deposit`, cat: 'Venue', priority: 'high', daysBefore: Math.min(daysUntil - 21, 240) },

      // Catering
      { title: 'Research caterers', desc: `Find caterers that can serve ${guests} guests with your preferred cuisine`, cat: 'Catering', priority: 'high', daysBefore: Math.round(daysUntil * 0.6) },
      { title: 'Schedule food tasting', desc: 'Book tasting sessions with top 2-3 caterers', cat: 'Catering', priority: 'medium', daysBefore: Math.round(daysUntil * 0.5) },
      { title: 'Finalize catering menu', desc: `Confirm menu for ${guests} guests including dietary options`, cat: 'Catering', priority: 'high', daysBefore: Math.round(daysUntil * 0.3) },
      { title: 'Confirm final guest count with caterer', desc: 'Send final headcount and seating arrangement', cat: 'Catering', priority: 'high', daysBefore: 14 },

      // Photography
      { title: 'Research photographers', desc: 'Review portfolios and shortlist 3-5 photographers', cat: 'Photography', priority: 'high', daysBefore: Math.round(daysUntil * 0.7) },
      { title: 'Book photographer', desc: 'Sign contract and pay advance for wedding photography', cat: 'Photography', priority: 'high', daysBefore: Math.round(daysUntil * 0.55) },
      { title: 'Plan pre-wedding photoshoot', desc: `Schedule pre-wedding shoot at a scenic location in ${loc}`, cat: 'Photography', priority: 'medium', daysBefore: Math.round(daysUntil * 0.25) },

      // Decoration
      { title: 'Decide decoration theme', desc: 'Choose color palette, floral style, and overall aesthetic', cat: 'Decoration', priority: 'medium', daysBefore: Math.round(daysUntil * 0.5) },
      { title: 'Book decorator', desc: 'Finalize decorator and share mood board / theme details', cat: 'Decoration', priority: 'high', daysBefore: Math.round(daysUntil * 0.4) },

      // Attire
      { title: 'Shop for wedding outfits', desc: `Start shopping for bridal and groom attire`, cat: 'Attire', priority: 'high', daysBefore: Math.round(daysUntil * 0.5) },
      { title: 'Final outfit fitting', desc: 'Schedule final alterations and fitting', cat: 'Attire', priority: 'medium', daysBefore: 21 },

      // Invitations
      { title: 'Design wedding invitations', desc: `Create invitation design for ${guests} guests`, cat: 'Invitations', priority: 'medium', daysBefore: Math.round(daysUntil * 0.45) },
      { title: 'Send out invitations', desc: `Mail/share invitations to all ${guests} guests`, cat: 'Invitations', priority: 'high', daysBefore: Math.round(daysUntil * 0.3) },
      { title: 'Follow up on RSVPs', desc: 'Contact guests who haven\'t responded', cat: 'Invitations', priority: 'medium', daysBefore: 21 },

      // Music & DJ
      { title: 'Book DJ / music band', desc: 'Research and book entertainment for reception', cat: 'Music & DJ', priority: 'medium', daysBefore: Math.round(daysUntil * 0.45) },
      { title: 'Share song preferences', desc: 'Create playlist and share must-play / do-not-play lists', cat: 'Music & DJ', priority: 'low', daysBefore: 14 },

      // Honeymoon
      { title: 'Research honeymoon destinations', desc: 'Shortlist destinations and compare packages', cat: 'Honeymoon', priority: 'medium', daysBefore: Math.round(daysUntil * 0.5) },
      { title: 'Book honeymoon flights & hotel', desc: 'Finalize and book travel arrangements', cat: 'Honeymoon', priority: 'medium', daysBefore: Math.round(daysUntil * 0.25) },

      // Logistics
      { title: 'Arrange guest accommodation', desc: `Block hotel rooms for outstation guests near ${venueName}`, cat: 'Logistics', priority: 'medium', daysBefore: Math.round(daysUntil * 0.3) },
      { title: 'Plan transportation', desc: 'Arrange transport for guests, bridal party, and vendors', cat: 'Logistics', priority: 'medium', daysBefore: 14 },
      { title: 'Create seating arrangement', desc: `Plan table assignments for ${guests} guests`, cat: 'Logistics', priority: 'medium', daysBefore: 10 },

      // Events
      { title: 'Plan mehendi ceremony', desc: 'Book mehendi artist and plan the event', cat: 'Events', priority: 'medium', daysBefore: Math.round(daysUntil * 0.2) },
      { title: 'Plan sangeet night', desc: 'Organize performances, music, and choreography', cat: 'Events', priority: 'medium', daysBefore: Math.round(daysUntil * 0.2) },
      { title: 'Plan wedding rehearsal', desc: 'Schedule rehearsal and rehearsal dinner', cat: 'Events', priority: 'low', daysBefore: 7 },

      // Beauty
      { title: 'Book makeup artist', desc: 'Research and book bridal makeup artist', cat: 'Beauty', priority: 'medium', daysBefore: Math.round(daysUntil * 0.4) },
      { title: 'Schedule bridal trial', desc: 'Book trial makeup and hair session', cat: 'Beauty', priority: 'medium', daysBefore: 30 },

      // Other
      { title: 'Get wedding insurance', desc: 'Research and purchase wedding insurance policy', cat: 'Other', priority: 'low', daysBefore: Math.round(daysUntil * 0.6) },
      { title: 'Apply for marriage license', desc: 'Complete paperwork for legal marriage registration', cat: 'Other', priority: 'high', daysBefore: 30 },
      { title: 'Write wedding vows', desc: 'Prepare personal vows for the ceremony', cat: 'Other', priority: 'low', daysBefore: 14 },
    ]

    // Add priority-specific tasks based on user selections
    const priorityTasks: typeof coreTasks = []
    if (priorities.includes('Videography')) {
      priorityTasks.push(
        { title: 'Book videographer', desc: 'Research and book cinematic wedding videographer', cat: 'Photography', priority: 'high', daysBefore: Math.round(daysUntil * 0.55) },
        { title: 'Plan same-day edit video', desc: 'Discuss same-day edit with videographer for reception', cat: 'Photography', priority: 'medium', daysBefore: 30 },
      )
    }
    if (priorities.includes('Cake')) {
      priorityTasks.push(
        { title: 'Research wedding cake bakers', desc: 'Find bakers and review designs', cat: 'Catering', priority: 'medium', daysBefore: Math.round(daysUntil * 0.4) },
        { title: 'Wedding cake tasting', desc: 'Visit bakeries for cake tasting and selection', cat: 'Catering', priority: 'low', daysBefore: Math.round(daysUntil * 0.3) },
      )
    }

    // Large wedding specific tasks
    if (guests > 200) {
      priorityTasks.push(
        { title: 'Hire event coordinator', desc: `With ${guests} guests, consider hiring a day-of coordinator`, cat: 'Logistics', priority: 'high', daysBefore: Math.round(daysUntil * 0.5) },
        { title: 'Set up guest management system', desc: 'Use the Guest List feature to track RSVPs and meal preferences', cat: 'Logistics', priority: 'medium', daysBefore: Math.round(daysUntil * 0.4) },
      )
    }

    const allTasks = [...coreTasks, ...priorityTasks]

    allTasks.forEach((t, i) => {
      const dueDate = offsetDate(wd, -t.daysBefore)
      const isPast = new Date(dueDate) < now
      addTask({
        id: `starter-${Date.now()}-${i}`,
        title: t.title,
        description: t.desc,
        category: t.cat,
        status: isPast ? 'todo' : 'todo', // all start as todo
        priority: t.priority,
        dueDate,
      })
    })
  }

  const handleFinish = () => {
    if (!coupleName1 || !coupleName2) {
      notifications.show({ title: 'Missing info', message: 'Please enter both names', color: 'red' })
      return
    }

    const workspace = {
      id: 'ws-' + Date.now(),
      coupleName1,
      coupleName2,
      weddingDate: weddingDate?.toISOString().split('T')[0] || null,
      location,
      venue,
      guestCount: Number(guestCount),
      totalBudget: Number(totalBudget),
      currency: '₹',
      priorities,
      weddingType,
      createdAt: new Date().toISOString(),
    }
    setWorkspace(workspace)

    const budget = Number(totalBudget)
    setBudgetCategories(
      BUDGET_CATEGORIES.map((c) => ({
        id: c.id,
        name: c.name,
        icon: c.icon,
        allocated: Math.round((budget * c.defaultPct) / 100),
        spent: 0,
        color: c.color,
      }))
    )

    invites.forEach((inv, i) => {
      addMember({
        id: 'inv-' + i,
        name: inv.email.split('@')[0],
        email: inv.email,
        role: inv.role as 'planner' | 'family',
        status: 'invited',
      })
    })

    // Generate smart starter tasks based on onboarding data
    generateStarterTasks()

    completeOnboarding()
    notifications.show({ title: 'Workspace Created! 🎊', message: `Welcome to your wedding planning workspace, ${coupleName1} & ${coupleName2}!`, color: 'green' })
    navigate('/dashboard')
  }

  const steps = [
    { label: 'Wedding Details', description: 'Tell us about your big day' },
    { label: 'Budget & Priorities', description: 'Set your budget' },
    { label: 'Invite Team', description: 'Add your planner & family' },
  ]

  return (
    <Box
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FDFAF7 0%, #f5ede4 50%, #ede0d4 100%)',
        padding: '24px',
      }}
    >
      <Center mb="xl">
        <Stack align="center" gap="xs">
          <Group gap="xs">
            <IconHeart size={28} color="#C9956C" fill="#C9956C" />
            <Title order={2} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>
              WeddingOS
            </Title>
          </Group>
          <Text c="dimmed" size="sm">Let's set up your wedding workspace</Text>
        </Stack>
      </Center>

      <Box maw={680} mx="auto">
        <Stepper
          active={active}
          color="roseGold"
          mb="xl"
          styles={{
            stepLabel: { fontFamily: "'DM Sans', sans-serif", fontSize: 13 },
            stepDescription: { fontSize: 11 },
          }}
        >
          {steps.map((s) => (
            <Stepper.Step key={s.label} label={s.label} description={s.description} />
          ))}
        </Stepper>

        <Card shadow="lg" radius="xl" p="xl" style={{ border: '1px solid rgba(201,149,108,0.15)' }}>
          {/* Step 1: Wedding Details */}
          {active === 0 && (
            <Stack gap="lg">
              <Box>
                <Title order={3} mb={4} style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  💍 Your Wedding Details
                </Title>
                <Text c="dimmed" size="sm">Tell us about your special day</Text>
              </Box>

              <SimpleGrid cols={2} spacing="md">
                <TextInput
                  label="Partner 1 Name"
                  placeholder="e.g. Priya"
                  value={coupleName1}
                  onChange={(e) => setCoupleName1(e.target.value)}
                  required
                />
                <TextInput
                  label="Partner 2 Name"
                  placeholder="e.g. Arjun"
                  value={coupleName2}
                  onChange={(e) => setCoupleName2(e.target.value)}
                  required
                />
              </SimpleGrid>

              <DatePickerInput
                label="Wedding Date"
                placeholder="Pick your wedding date"
                value={weddingDate}
                onChange={setWeddingDate}
                leftSection={<IconHeart size={16} color="#C9956C" />}
                minDate={new Date()}
                radius="md"
              />

              <TextInput
                label="Wedding Location / City"
                placeholder="e.g. Mumbai, India"
                leftSection={<IconMapPin size={16} />}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />

              <TextInput
                label="Venue Name"
                placeholder="e.g. The Taj Mahal Palace"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
              />

              <SimpleGrid cols={2} spacing="md">
                <NumberInput
                  label="Expected Guest Count"
                  placeholder="e.g. 200"
                  leftSection={<IconUsers size={16} />}
                  value={guestCount}
                  onChange={setGuestCount}
                  min={1}
                  max={10000}
                />
                <Select
                  label="Wedding Type"
                  description="Helps generate region-specific events"
                  data={WEDDING_TYPE_OPTIONS}
                  value={weddingType}
                  onChange={(v) => { if (v) setWeddingType(v as WeddingType) }}
                  radius="md"
                  searchable
                />
              </SimpleGrid>
            </Stack>
          )}

          {/* Step 2: Budget */}
          {active === 1 && (
            <Stack gap="lg">
              <Box>
                <Title order={3} mb={4} style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  💰 Budget & Priorities
                </Title>
                <Text c="dimmed" size="sm">Set your total budget and what matters most</Text>
              </Box>

              <NumberInput
                label="Total Wedding Budget (₹)"
                placeholder="e.g. 2000000"
                leftSection={<IconWallet size={16} />}
                value={totalBudget}
                onChange={setTotalBudget}
                min={10000}
                thousandSeparator=","
                prefix="₹ "
                size="md"
              />

              <Box>
                <Text size="sm" fw={500} mb="xs">Budget Allocation Preview</Text>
                <SimpleGrid cols={3} spacing="xs">
                  {BUDGET_CATEGORIES.map((cat) => (
                    <Paper
                      key={cat.id}
                      p="sm"
                      radius="md"
                      style={{ border: `1px solid ${cat.color}30`, background: `${cat.color}08` }}
                    >
                      <Text size="lg" mb={2}>{cat.icon}</Text>
                      <Text size="xs" fw={500}>{cat.name}</Text>
                      <Text size="xs" c="dimmed">{cat.defaultPct}%</Text>
                      <Text size="xs" fw={600} style={{ color: cat.color }}>
                        ₹{Math.round((Number(totalBudget) * cat.defaultPct) / 100).toLocaleString('en-IN')}
                      </Text>
                    </Paper>
                  ))}
                </SimpleGrid>
                <Text size="xs" c="dimmed" mt="xs">
                  You can adjust these allocations in the Budget Planner
                </Text>
              </Box>

              <MultiSelect
                label="Top Priorities"
                description="What matters most to you?"
                placeholder="Select your priorities"
                leftSection={<IconStar size={16} />}
                data={PRIORITY_OPTIONS}
                value={priorities}
                onChange={setPriorities}
                maxValues={5}
              />
            </Stack>
          )}

          {/* Step 3: Invite */}
          {active === 2 && (
            <Stack gap="lg">
              <Box>
                <Title order={3} mb={4} style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  👥 Invite Your Team
                </Title>
                <Text c="dimmed" size="sm">Add your wedding planner and family members</Text>
              </Box>

              <Group gap="sm" align="flex-end">
                <TextInput
                  label="Email Address"
                  placeholder="planner@example.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  style={{ flex: 1 }}
                />
                <Box>
                  <Text size="sm" fw={500} mb={4}>Role</Text>
                  <Group gap="xs">
                    {(['planner', 'family'] as const).map((r) => (
                      <Badge
                        key={r}
                        size="lg"
                        variant={inviteRole === r ? 'filled' : 'light'}
                        color="roseGold"
                        style={{ cursor: 'pointer', textTransform: 'capitalize' }}
                        onClick={() => setInviteRole(r)}
                      >
                        {r}
                      </Badge>
                    ))}
                  </Group>
                </Box>
                <ActionIcon
                  size="lg"
                  color="roseGold"
                  variant="filled"
                  radius="md"
                  onClick={handleAddInvite}
                  mb={1}
                >
                  <IconPlus size={18} />
                </ActionIcon>
              </Group>

              {invites.length > 0 && (
                <Stack gap="xs">
                  <Text size="sm" fw={500}>Pending Invites</Text>
                  {invites.map((inv, i) => (
                    <Paper key={i} p="sm" radius="md" style={{ border: '1px solid #f0ebe5' }}>
                      <Group justify="space-between">
                        <Group gap="xs">
                          <Badge size="sm" color="roseGold" variant="light" tt="capitalize">{inv.role}</Badge>
                          <Text size="sm">{inv.email}</Text>
                        </Group>
                        <ActionIcon
                          size="sm"
                          color="red"
                          variant="subtle"
                          onClick={() => setInvites(invites.filter((_, j) => j !== i))}
                        >
                          <IconX size={14} />
                        </ActionIcon>
                      </Group>
                    </Paper>
                  ))}
                </Stack>
              )}

              <Paper
                p="md"
                radius="md"
                style={{ background: 'rgba(201,149,108,0.06)', border: '1px solid rgba(201,149,108,0.2)' }}
              >
                <Text size="sm" c="dimmed">
                  💡 You can always invite more people later from Settings. Invites will be sent via email.
                </Text>
              </Paper>
            </Stack>
          )}

          {/* Navigation */}
          <Group justify="space-between" mt="xl">
            <Button
              variant="subtle"
              color="gray"
              leftSection={<IconArrowLeft size={16} />}
              onClick={() => setActive(Math.max(0, active - 1))}
              disabled={active === 0}
            >
              Back
            </Button>
            {active < 2 ? (
              <Button
                rightSection={<IconArrowRight size={16} />}
                onClick={() => setActive(active + 1)}
                style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}
              >
                Continue
              </Button>
            ) : (
              <Button
                rightSection={<IconCheck size={16} />}
                onClick={handleFinish}
                style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}
              >
                Create Workspace
              </Button>
            )}
          </Group>
        </Card>
      </Box>
    </Box>
  )
}
