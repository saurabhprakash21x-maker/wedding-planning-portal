import { useState } from 'react'
import {
  Box, Button, Card, Grid, Group, Paper, Stack, Text, Title,
  Badge, ActionIcon, TextInput, Select, SimpleGrid, Image,
  Modal, ThemeIcon, Tabs,
} from '@mantine/core'
import {
  IconSearch, IconHeart, IconHeartFilled, IconStar, IconPhone,
  IconBuildingStore, IconCheck, IconPlus, IconExternalLink,
} from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'
import { useActiveWorkspace, Vendor } from '../store/useWeddingStore'

const CATEGORIES = ['All', 'Photography', 'Videography', 'Decoration', 'Catering', 'Music & DJ', 'Attire', 'Venue']

const statusColors: Record<string, string> = {
  contacted: 'blue', negotiating: 'orange', booked: 'green', confirmed: 'teal',
}

function VendorCard({ vendor, onShortlist, onOnboard }: {
  vendor: Vendor
  onShortlist: (id: string) => void
  onOnboard: (id: string) => void
}) {
  return (
    <Card radius="xl" p={0} style={{ border: '1px solid #f0ebe5', overflow: 'hidden' }}>
      <Box style={{ position: 'relative' }}>
        <Image src={vendor.image} h={160} alt={vendor.name} style={{ objectFit: 'cover' }} fallbackSrc="https://placehold.co/400x160/f5ede4/C9956C?text=Vendor" />
        <ActionIcon
          style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(255,255,255,0.9)' }}
          radius="xl"
          size="md"
          onClick={() => onShortlist(vendor.id)}
        >
          {vendor.isShortlisted
            ? <IconHeartFilled size={16} color="#C9956C" />
            : <IconHeart size={16} color="#aaa" />}
        </ActionIcon>
        {vendor.isOnboarded && (
          <Badge
            style={{ position: 'absolute', top: 10, left: 10 }}
            color="green"
            variant="filled"
            size="sm"
            leftSection={<IconCheck size={10} />}
          >
            Onboarded
          </Badge>
        )}
        {vendor.status && !vendor.isOnboarded && (
          <Badge style={{ position: 'absolute', top: 10, left: 10 }} color={statusColors[vendor.status] || 'gray'} variant="filled" size="sm">
            {vendor.status}
          </Badge>
        )}
      </Box>
      <Box p="md">
        <Group justify="space-between" mb={4}>
          <Text fw={600} size="sm" lineClamp={1}>{vendor.name}</Text>
          <Group gap={4}>
            <IconStar size={12} color="#f08c00" fill="#f08c00" />
            <Text size="xs" fw={600}>{vendor.rating}</Text>
            <Text size="xs" c="dimmed">({vendor.reviewCount})</Text>
          </Group>
        </Group>
        <Badge size="xs" color="roseGold" variant="light" mb="xs">{vendor.category}</Badge>
        <Text size="xs" c="dimmed" lineClamp={2} mb="xs">{vendor.description}</Text>
        <Text size="xs" fw={600} style={{ color: '#C9956C' }} mb="xs">{vendor.priceRange}</Text>
        <Group gap={4} mb="md" wrap="wrap">
          {vendor.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} size="xs" variant="outline" color="gray" radius="sm">{tag}</Badge>
          ))}
        </Group>
        <Group gap="xs">
          <Button
            size="xs"
            variant="light"
            color="roseGold"
            leftSection={<IconPhone size={12} />}
            style={{ flex: 1 }}
            component="a"
            href={`tel:${vendor.contact}`}
          >
            Contact
          </Button>
          {!vendor.isOnboarded ? (
            <Button
              size="xs"
              style={{ flex: 1, background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}
              leftSection={<IconPlus size={12} />}
              onClick={() => onOnboard(vendor.id)}
            >
              Onboard
            </Button>
          ) : (
            <Button size="xs" variant="light" color="green" style={{ flex: 1 }} leftSection={<IconCheck size={12} />} disabled>
              Added
            </Button>
          )}
        </Group>
      </Box>
    </Card>
  )
}

export default function VendorsPage() {
  const { vendors, toggleVendorShortlist, onboardVendor, workspace } = useActiveWorkspace()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [tab, setTab] = useState<string | null>('all')

  const filtered = vendors.filter((v) => {
    const matchSearch = v.name.toLowerCase().includes(search.toLowerCase()) || v.description.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'All' || v.category === category
    const matchTab = tab === 'all' || (tab === 'shortlisted' && v.isShortlisted) || (tab === 'onboarded' && v.isOnboarded)
    return matchSearch && matchCat && matchTab
  })

  const handleOnboard = (id: string) => {
    onboardVendor(id)
    const vendor = vendors.find((v) => v.id === id)
    notifications.show({ title: 'Vendor Onboarded! 🎉', message: `${vendor?.name} has been added to your workspace`, color: 'green' })
  }

  const handleShortlist = (id: string) => {
    const vendor = vendors.find((v) => v.id === id)
    toggleVendorShortlist(id)
    notifications.show({
      title: vendor?.isShortlisted ? 'Removed from shortlist' : 'Added to shortlist ❤️',
      message: vendor?.name,
      color: vendor?.isShortlisted ? 'gray' : 'pink',
    })
  }

  return (
    <Box pb="xl">
      <Group justify="space-between" mb="xl">
        <Box>
          <Title order={2} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>Vendor Hub</Title>
          <Text c="dimmed" size="sm">Find, shortlist and onboard your wedding vendors</Text>
        </Box>
        <Group gap="sm">
          <Badge size="lg" color="roseGold" variant="light">{vendors.filter((v) => v.isShortlisted).length} Shortlisted</Badge>
          <Badge size="lg" color="green" variant="light">{vendors.filter((v) => v.isOnboarded).length} Onboarded</Badge>
        </Group>
      </Group>

      {/* Budget hint */}
      {workspace && (
        <Paper p="md" radius="lg" mb="xl" style={{ background: 'linear-gradient(135deg, rgba(201,149,108,0.08), rgba(232,213,196,0.12))', border: '1px solid rgba(201,149,108,0.2)' }}>
          <Group gap="sm">
            <Text size="sm">💡</Text>
            <Text size="sm">
              Your total budget is <strong>{workspace.currency}{workspace.totalBudget.toLocaleString('en-IN')}</strong>.
              Vendors are shown based on your priorities: <strong>{workspace.priorities.join(', ')}</strong>
            </Text>
          </Group>
        </Paper>
      )}

      {/* Tabs */}
      <Tabs value={tab} onChange={setTab} mb="lg" color="roseGold">
        <Tabs.List>
          <Tabs.Tab value="all">All Vendors ({vendors.length})</Tabs.Tab>
          <Tabs.Tab value="shortlisted">Shortlisted ({vendors.filter((v) => v.isShortlisted).length})</Tabs.Tab>
          <Tabs.Tab value="onboarded">My Vendors ({vendors.filter((v) => v.isOnboarded).length})</Tabs.Tab>
        </Tabs.List>
      </Tabs>

      {/* Search & Filter */}
      <Group gap="sm" mb="xl" wrap="wrap">
        <TextInput
          placeholder="Search vendors..."
          leftSection={<IconSearch size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 200 }}
          radius="md"
        />
        <Group gap="xs" wrap="wrap">
          {CATEGORIES.map((cat) => (
            <Badge
              key={cat}
              size="lg"
              variant={category === cat ? 'filled' : 'light'}
              color="roseGold"
              style={{ cursor: 'pointer' }}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </Badge>
          ))}
        </Group>
      </Group>

      {/* Vendor Grid */}
      {filtered.length === 0 ? (
        <Card radius="xl" p="xl" style={{ border: '1px solid #f0ebe5', textAlign: 'center' }}>
          <Text size="xl" mb="xs">🏪</Text>
          <Text fw={500}>No vendors found</Text>
          <Text c="dimmed" size="sm">Try adjusting your search or filters</Text>
        </Card>
      ) : (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
          {filtered.map((vendor) => (
            <VendorCard
              key={vendor.id}
              vendor={vendor}
              onShortlist={handleShortlist}
              onOnboard={handleOnboard}
            />
          ))}
        </SimpleGrid>
      )}
    </Box>
  )
}
