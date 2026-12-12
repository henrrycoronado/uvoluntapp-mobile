/**
 * Tokens del sistema de diseño, tomados de Figma SistemaPastoral (variables --uva-*,
 * página 09 · Prototipos Móvil). El tema claro es el del Figma y el de inicio; el oscuro
 * sigue los mismos tokens que la web.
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
  borderSoft: '#E4E4E7', // borde de tarjetas y barra inferior
  iconMuted: '#A1A1A9', // íconos y etiquetas inactivas de la barra inferior
  welcome: '#FFFAE8', // tarjeta de bienvenida del inicio
  welcomeBorder: '#FFF5D1',
  infoBox: '#EFEFEF', // cajas de ayuda grises (acceso y recuperación)
  mapPlaceholder: '#E8ECE6',
  neutralBadge: '#F4F4F5',
  neutralBadgeText: '#52525B',
  publishedBadge: '#FFF6CC',
  publishedBadgeText: '#785E0C',
  console: '#EEF0FB', // acceso a la consola web (HOME 01B)
  consoleBorder: '#C9D0F2',
  consoleText: '#4458B6',
  notice: '#FFF8E6', // aviso de roles asignados por un administrador
  noticeIcon: '#A16207',
  link: '#176D43', // --uva-status-success-fg (enlaces y acentos verdes)
  success: '#176D43',
  successBackground: '#E8F5EE',
  error: '#B3261E',
  errorBackground: '#FCEAE8',
  warning: '#8A5A00',
  warningBackground: '#FFF4DB',
};

export type Colors = { [K in keyof typeof colors]: string };

/** Tema oscuro: mismas claves, los valores del tema oscuro de la web. */
export const darkColors: Colors = {
  primary: '#FFD700',
  onPrimary: '#18181B',
  primarySoft: '#3A3320',
  background: '#1E1E1E',
  surface: '#2A2A2A',
  text: '#FFFFFF',
  textMuted: '#A0A0A0',
  border: '#3A3A3A',
  borderSoft: '#333333',
  iconMuted: '#8A8A8A',
  welcome: '#2E2A1C',
  welcomeBorder: '#3A3320',
  infoBox: '#262626',
  mapPlaceholder: '#2C322B',
  neutralBadge: '#333333',
  neutralBadgeText: '#D4D4D8',
  publishedBadge: '#3A3320',
  publishedBadgeText: '#FFD700',
  console: '#232842',
  consoleBorder: '#36406E',
  consoleText: '#A5B4FC',
  notice: '#2E2A1C',
  noticeIcon: '#FBBF24',
  link: '#4ADE80',
  success: '#4ADE80',
  successBackground: '#173A26',
  error: '#F87171',
  errorBackground: '#3B1D1B',
  warning: '#FBBF24',
  warningBackground: '#3A2E12',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  section: 20,
  lg: 24,
  xl: 32,
} as const;
export const radius = { sm: 6, md: 12, lg: 14, xl: 16, pill: 999 } as const;

/** Fuentes del Figma, empaquetadas en android/app/src/main/assets/fonts. */
export const fonts = {
  display: 'SpaceGrotesk-Bold',
  displayMedium: 'SpaceGrotesk-Medium',
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semibold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
} as const;

export const typography = {
  title: { fontFamily: fonts.display, fontSize: 28 },
  subtitle: { fontFamily: fonts.display, fontSize: 17 },
  heading: { fontFamily: fonts.display, fontSize: 15 },
  body: { fontFamily: fonts.regular, fontSize: 14 },
  strong: { fontFamily: fonts.semibold, fontSize: 14 },
  label: { fontFamily: fonts.medium, fontSize: 13 },
  caption: { fontFamily: fonts.regular, fontSize: 12 },
  overline: {
    fontFamily: fonts.displayMedium,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
} as const;

export type TypographyVariant = keyof typeof typography;
