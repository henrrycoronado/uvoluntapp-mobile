/**
 * Tokens del sistema de diseño, tomados de Figma SistemaPastoral (variables --uva-*,
 * página 09 · Prototipos Móvil). Solo tema claro, como el diseño.
 */
export const colors = {
  primary: '#FFD700', // --uva-action-primary
  onPrimary: '#18181B', // --uva-text-on-accent
  primarySoft: '#FFF8DC', // fondo del bloque de bienvenida
  background: '#F9F9F9', // --uva-background-canvas
  surface: '#FFFFFF', // --uva-background-surface
  text: '#18181B', // --uva-text-primary
  textMuted: '#71717A', // --uva-text-secondary
  border: '#D4D4D8', // --uva-border-default
  link: '#176D43', // --uva-status-success-fg (enlaces y acentos verdes)
  success: '#176D43',
  successBackground: '#E8F5EE',
  error: '#B3261E',
  errorBackground: '#FCEAE8',
  warning: '#8A5A00',
  warningBackground: '#FFF4DB',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { sm: 6, md: 10, lg: 14, pill: 999 } as const;

export const typography = {
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.3 },
  subtitle: { fontSize: 17, fontWeight: '700' },
  body: { fontSize: 15, fontWeight: '400' },
  caption: { fontSize: 12, fontWeight: '400' },
  overline: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
} as const;

export type Colors = typeof colors;
export type TypographyVariant = keyof typeof typography;
