import { useState } from 'react'
import {
  Box, Button, Card, Grid, Group, Paper, ScrollArea, Stack,
  Text, TextInput, Title, Badge, Avatar, ActionIcon, Divider,
} from '@mantine/core'
import { IconSend, IconPlus, IconMessages } from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'
import { useActiveWorkspace } from '../store/useWeddingStore'

const roleColors: Record<string, string> = {
  couple: '#C9956C', planner: '#6B9E78', vendor: '#8B7355', family: '#d09468',
}

export default function MessagesPage() {
  const { messageThreads, messages, currentUser, addMessage } = useActiveWorkspace()
  const [activeThread, setActiveThread] = useState<string | null>(messageThreads[0]?.id || null)
  const [newMsg, setNewMsg] = useState('')

  const threadMessages = messages.filter((m) => m.threadId === activeThread)
  const activeThreadData = messageThreads.find((t) => t.id === activeThread)

  const handleSend = () => {
    if (!newMsg.trim() || !activeThread || !currentUser) return
    addMessage({
      id: 'msg-' + Date.now(),
      threadId: activeThread,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      content: newMsg.trim(),
      timestamp: new Date().toISOString(),
      isRead: true,
    })
    setNewMsg('')
  }

  const formatTime = (ts: string) => {
    const d = new Date(ts)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  }

  return (
    <Box pb="xl">
      <Group justify="space-between" mb="xl">
        <Box>
          <Title order={2} style={{ fontFamily: "'Cormorant Garamond', serif", color: '#2D2926' }}>Messages</Title>
          <Text c="dimmed" size="sm">Communicate with your planner, vendors and family</Text>
        </Box>
        <Button
          leftSection={<IconPlus size={16} />}
          style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)', border: 'none' }}
          onClick={() => notifications.show({ title: 'Coming soon', message: 'New thread creation will be available soon', color: 'blue' })}
        >
          New Thread
        </Button>
      </Group>

      <Card radius="xl" p={0} style={{ border: '1px solid #f0ebe5', overflow: 'hidden', height: 600 }}>
        <Grid gutter={0} style={{ height: '100%' }}>
          {/* Thread List */}
          <Grid.Col span={{ base: 12, sm: 4 }} style={{ borderRight: '1px solid #f0ebe5', height: '100%' }}>
            <Box p="md" style={{ borderBottom: '1px solid #f0ebe5' }}>
              <Text fw={600} size="sm">Conversations</Text>
            </Box>
            <ScrollArea h={540}>
              {messageThreads.map((thread) => (
                <Box
                  key={thread.id}
                  p="md"
                  style={{
                    cursor: 'pointer',
                    background: activeThread === thread.id ? 'rgba(201,149,108,0.08)' : 'transparent',
                    borderBottom: '1px solid #f9f5f1',
                    borderLeft: activeThread === thread.id ? '3px solid #C9956C' : '3px solid transparent',
                  }}
                  onClick={() => setActiveThread(thread.id)}
                >
                  <Group justify="space-between" mb={4}>
                    <Text size="sm" fw={600} lineClamp={1}>{thread.title}</Text>
                    {thread.unreadCount > 0 && (
                      <Badge size="xs" color="roseGold" variant="filled" circle>{thread.unreadCount}</Badge>
                    )}
                  </Group>
                  <Text size="xs" c="dimmed" lineClamp={1}>{thread.lastMessage || 'No messages yet'}</Text>
                  {thread.lastMessageTime && (
                    <Text size="xs" c="dimmed" mt={2}>{formatTime(thread.lastMessageTime)}</Text>
                  )}
                </Box>
              ))}
            </ScrollArea>
          </Grid.Col>

          {/* Chat Area */}
          <Grid.Col span={{ base: 12, sm: 8 }} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {activeThread ? (
              <>
                {/* Chat Header */}
                <Box p="md" style={{ borderBottom: '1px solid #f0ebe5' }}>
                  <Text fw={600} size="sm">{activeThreadData?.title}</Text>
                  <Text size="xs" c="dimmed">{activeThreadData?.participants.length} participants</Text>
                </Box>

                {/* Messages */}
                <ScrollArea flex={1} p="md">
                  <Stack gap="md">
                    {threadMessages.length === 0 ? (
                      <Box style={{ textAlign: 'center', padding: '40px 0' }}>
                        <Text size="xl" mb="xs">💬</Text>
                        <Text c="dimmed" size="sm">No messages yet. Start the conversation!</Text>
                      </Box>
                    ) : (
                      threadMessages.map((msg) => {
                        const isMe = msg.senderId === currentUser?.id
                        return (
                          <Group key={msg.id} justify={isMe ? 'flex-end' : 'flex-start'} align="flex-end" gap="xs">
                            {!isMe && (
                              <Avatar size="sm" radius="xl" color="roseGold" style={{ background: roleColors[msg.senderRole] || '#C9956C' }}>
                                {msg.senderName.charAt(0)}
                              </Avatar>
                            )}
                            <Box maw="70%">
                              {!isMe && (
                                <Group gap="xs" mb={4}>
                                  <Text size="xs" fw={600}>{msg.senderName}</Text>
                                  <Badge size="xs" variant="light" color="roseGold" tt="capitalize">{msg.senderRole}</Badge>
                                </Group>
                              )}
                              <Paper
                                p="sm"
                                radius="lg"
                                style={{
                                  background: isMe ? 'linear-gradient(135deg, #C9956C, #8B7355)' : '#f9f5f1',
                                  borderBottomRightRadius: isMe ? 4 : undefined,
                                  borderBottomLeftRadius: !isMe ? 4 : undefined,
                                }}
                              >
                                <Text size="sm" style={{ color: isMe ? 'white' : '#2D2926' }}>{msg.content}</Text>
                              </Paper>
                              <Text size="xs" c="dimmed" mt={2} ta={isMe ? 'right' : 'left'}>
                                {formatTime(msg.timestamp)}
                              </Text>
                            </Box>
                            {isMe && (
                              <Avatar size="sm" radius="xl" style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)' }}>
                                {currentUser?.name.charAt(0)}
                              </Avatar>
                            )}
                          </Group>
                        )
                      })
                    )}
                  </Stack>
                </ScrollArea>

                {/* Input */}
                <Box p="md" style={{ borderTop: '1px solid #f0ebe5' }}>
                  <Group gap="sm">
                    <TextInput
                      placeholder="Type a message..."
                      value={newMsg}
                      onChange={(e) => setNewMsg(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                      style={{ flex: 1 }}
                      radius="xl"
                    />
                    <ActionIcon
                      size="lg"
                      radius="xl"
                      style={{ background: 'linear-gradient(135deg, #C9956C, #8B7355)' }}
                      onClick={handleSend}
                      disabled={!newMsg.trim()}
                    >
                      <IconSend size={16} color="white" />
                    </ActionIcon>
                  </Group>
                </Box>
              </>
            ) : (
              <Box style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                <Stack align="center" gap="xs">
                  <IconMessages size={48} color="#C9956C" opacity={0.4} />
                  <Text c="dimmed">Select a conversation to start messaging</Text>
                </Stack>
              </Box>
            )}
          </Grid.Col>
        </Grid>
      </Card>
    </Box>
  )
}
