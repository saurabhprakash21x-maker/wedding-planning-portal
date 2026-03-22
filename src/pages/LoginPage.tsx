import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box, Button, Card, Center, Group, PasswordInput, Stack,
  Text, TextInput, Title, Divider, Anchor, Paper, Alert,
} from '@mantine/core'
import { IconHeart, IconMail, IconLock, IconSparkles, IconAlertCircle, IconUser } from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'
import { useWeddingStore } from '../store/useWeddingStore'
import { signUp, signIn } from '../lib/authService'
import { isSupabaseConfigured } from '../lib/supabase'

export default function LoginPage() {
  const navigate = useNavigate()
  const { setCurrentUser, initializeDemoData, initializePlannerDemo, completeOnboarding } = useWeddingStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [isSignup, setIsSignup] = useState(false)
  const [name, setName] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    if (!email || !password) {
      setErrorMsg('Please fill in all required fields.')
      return
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.')
      return
    }

    setLoading(true)

    if (isSupabaseConfigured()) {
      // ===== SUPABASE AUTH =====
      if (isSignup) {
        const result = await signUp(email, password, name)
        setLoading(false)
        if (!result.success) {
          setErrorMsg(result.error || 'Registration failed.')
          return
        }
        if (result.user) {
          setCurrentUser({
            id: result.user.id,
            name: name || email.split('@')[0],
            email: result.user.email || email,
            role: 'couple',
            status: 'active',
          })
        }
        notifications.show({
          title: 'Account created! 🎊',
          message: "Let's set up your wedding workspace.",
          color: 'green',
        })
        navigate('/onboarding')
      } else {
        const result = await signIn(email, password)
        setLoading(false)
        if (!result.success) {
          setErrorMsg(result.error || 'Sign in failed.')
          return
        }
        if (result.user) {
          setCurrentUser({
            id: result.user.id,
            name: result.user.user_metadata?.name || email.split('@')[0],
            email: result.user.email || email,
            role: 'couple',
            status: 'active',
          })
        }
        notifications.show({
          title: 'Welcome back! 💍',
          message: 'Redirecting to your wedding workspace...',
          color: 'green',
        })
        if (result.hasWorkspace) {
          completeOnboarding()
          navigate('/dashboard')
        } else {
          navigate('/onboarding')
        }
      }
    } else {
      // ===== DEMO/LOCAL MODE (no Supabase) =====
      await new Promise((r) => setTimeout(r, 600))
      setLoading(false)
      setCurrentUser({
        id: 'local-' + Date.now(),
        name: name || email.split('@')[0],
        email,
        role: 'couple',
        status: 'active',
      })
      notifications.show({
        title: isSignup ? 'Account created! 🎊' : 'Welcome! 💍',
        message: isSignup ? "Let's set up your workspace." : 'Running in demo mode (no backend).',
        color: 'green',
      })
      navigate('/onboarding')
    }
  }

  const handleDemoLogin = () => {
    setLoading(true)
    setErrorMsg('')
    setTimeout(() => {
      setCurrentUser({ id: 'm-1', name: 'Priya Sharma', email: 'priya@example.com', role: 'couple', status: 'active' })
      initializeDemoData()
      setLoading(false)
      notifications.show({ title: 'Demo Mode Activated 🎊', message: "Exploring Priya & Arjun's wedding workspace", color: 'green' })
      navigate('/dashboard')
    }, 600)
  }

  return (
    <Box
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FDFAF7 0%, #f5ede4 50%, #ede0d4 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <Box
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: `radial-gradient(circle at 20% 20%, rgba(201,149,108,0.08) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(107,158,120,0.06) 0%, transparent 50%)`,
          pointerEvents: 'none',
        }}
      />

      <Box w="100%" maw={460} style={{ position: 'relative' }}>
        <Center mb="xl">
          <Stack align="center" gap="xs">
            <Box
              style={{
                width: 64, height: 64, borderRadius: '50%',
                background: 'linear-gradient(135deg, #C9956C, #8B7355)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(201,149,108,0.3)',
              }}
            >
              <IconHeart size={32} color="white" fill="white" />
            </Box>
            <Title
              order={1}
              style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926', letterSpacing: '-1px' }}
            >
              WeddingOS
            </Title>
            <Text c="dimmed" size="sm" ta="center">
              Your complete wedding planning workspace
            </Text>
          </Stack>
        </Center>

        <Card shadow="lg" radius="xl" p="xl" style={{ border: '1px solid rgba(201,149,108,0.15)' }}>
          <Title order={3} mb="xs" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            {isSignup ? 'Create your workspace' : 'Welcome back'}
          </Title>
          <Text c="dimmed" size="sm" mb="lg">
            {isSignup ? 'Start planning your perfect wedding' : 'Sign in to continue planning'}
          </Text>

          {!isSupabaseConfigured() && (
            <Alert color="orange" variant="light" mb="md" radius="md" title="Demo Mode">
              No backend connected. Data is stored locally in your browser.
            </Alert>
          )}

          {errorMsg && (
            <Alert
              icon={<IconAlertCircle size={16} />}
              color="red"
              variant="light"
              mb="md"
              radius="md"
              onClose={() => setErrorMsg('')}
              withCloseButton
            >
              {errorMsg}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              {isSignup && (
                <TextInput
                  label="Your Name"
                  placeholder="e.g. Priya & Arjun"
                  leftSection={<IconUser size={16} />}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  radius="md"
                />
              )}
              <TextInput
                label="Email Address"
                placeholder="you@example.com"
                leftSection={<IconMail size={16} />}
                value={email}
                onChange={(e) => { setEmail(e.target.value); setErrorMsg('') }}
                radius="md"
                required
              />
              <PasswordInput
                label="Password"
                placeholder={isSignup ? 'Min. 6 characters' : 'Your password'}
                leftSection={<IconLock size={16} />}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrorMsg('') }}
                radius="md"
                required
              />
              <Button
                type="submit"
                fullWidth
                size="md"
                loading={loading}
                style={{
                  background: 'linear-gradient(135deg, #C9956C, #8B7355)',
                  border: 'none',
                  marginTop: 4,
                }}
              >
                {isSignup ? 'Create Account' : 'Sign In'}
              </Button>
            </Stack>
          </form>

          <Divider label="or" labelPosition="center" my="md" />

          <Stack gap="xs">
            <Button
              fullWidth
              variant="light"
              color="roseGold"
              size="md"
              leftSection={<IconSparkles size={16} />}
              onClick={handleDemoLogin}
              loading={loading}
              style={{ border: '1px solid rgba(201,149,108,0.3)' }}
            >
              👰 Explore as Couple
            </Button>
            <Button
              fullWidth
              variant="light"
              color="green"
              size="md"
              leftSection={<IconUser size={16} />}
              loading={loading}
              style={{ border: '1px solid rgba(107,158,120,0.3)' }}
              onClick={() => {
                setLoading(true)
                setErrorMsg('')
                setTimeout(() => {
                  setCurrentUser({ id: 'planner-1', name: 'Meera Kapoor', email: 'meera@weddingplanner.com', role: 'planner', status: 'active' })
                  initializePlannerDemo()
                  setLoading(false)
                  notifications.show({ title: 'Planner Mode 📋', message: 'Managing 3 wedding workspaces as Meera Kapoor', color: 'green' })
                  navigate('/planner')
                }, 600)
              }}
            >
              📋 Explore as Wedding Planner
            </Button>
          </Stack>

          <Text ta="center" size="sm" mt="md" c="dimmed">
            {isSignup ? 'Already have an account? ' : "Don't have an account? "}
            <Anchor
              size="sm"
              c="roseGold"
              style={{ cursor: 'pointer' }}
              onClick={() => { setIsSignup(!isSignup); setErrorMsg('') }}
            >
              {isSignup ? 'Sign in' : 'Create one'}
            </Anchor>
          </Text>
        </Card>

        <Paper
          mt="lg"
          p="md"
          radius="lg"
          style={{ background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(201,149,108,0.1)' }}
        >
          <Group justify="space-around" wrap="wrap">
            {[
              { emoji: '💰', label: 'Budget' },
              { emoji: '✅', label: 'Tasks' },
              { emoji: '👥', label: 'Guests' },
              { emoji: '🎪', label: 'Events' },
              { emoji: '🎁', label: 'Shagun' },
              { emoji: '🎯', label: 'Game Day' },
            ].map((f) => (
              <Stack key={f.label} align="center" gap={4}>
                <Text size="xl">{f.emoji}</Text>
                <Text size="xs" c="dimmed" ta="center">{f.label}</Text>
              </Stack>
            ))}
          </Group>
        </Paper>
      </Box>
    </Box>
  )
}
