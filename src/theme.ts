import { createTheme, MantineColorsTuple } from '@mantine/core'

const roseGold: MantineColorsTuple = [
  '#fdf5f0',
  '#f5e8de',
  '#ead0bc',
  '#dfb797',
  '#d6a17a',
  '#d09468',
  '#ce8d5e',
  '#b77a4d',
  '#a36b42',
  '#8e5b35',
]

const sage: MantineColorsTuple = [
  '#f0f7f2',
  '#e0ede4',
  '#bdd9c5',
  '#98c4a5',
  '#79b289',
  '#67a778',
  '#5da270',
  '#4d8d5f',
  '#427d53',
  '#346b45',
]

export const theme = createTheme({
  primaryColor: 'roseGold',
  colors: {
    roseGold,
    sage,
  },
  fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontFamilyMonospace: 'Monaco, Courier, monospace',
  headings: {
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    fontWeight: '600',
    sizes: {
      h1: { fontSize: '2.5rem', lineHeight: '1.2' },
      h2: { fontSize: '2rem', lineHeight: '1.25' },
      h3: { fontSize: '1.5rem', lineHeight: '1.3' },
      h4: { fontSize: '1.25rem', lineHeight: '1.35' },
    },
  },
  radius: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
  },
  spacing: {
    xs: '8px',
    sm: '12px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
  shadows: {
    xs: '0 1px 3px rgba(45, 41, 38, 0.06)',
    sm: '0 2px 8px rgba(45, 41, 38, 0.08)',
    md: '0 4px 16px rgba(45, 41, 38, 0.10)',
    lg: '0 8px 32px rgba(45, 41, 38, 0.12)',
    xl: '0 16px 48px rgba(45, 41, 38, 0.14)',
  },
  components: {
    Button: {
      defaultProps: {
        radius: 'md',
      },
    },
    Card: {
      defaultProps: {
        radius: 'lg',
        shadow: 'sm',
        padding: 'xl',
      },
    },
    TextInput: {
      defaultProps: {
        radius: 'md',
      },
    },
    Select: {
      defaultProps: {
        radius: 'md',
      },
    },
    Badge: {
      defaultProps: {
        radius: 'sm',
      },
    },
    Paper: {
      defaultProps: {
        radius: 'lg',
        shadow: 'sm',
      },
    },
  },
})
