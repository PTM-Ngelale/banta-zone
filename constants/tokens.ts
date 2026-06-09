export const colors = {
  primary:                   '#e94560',
  onPrimary:                 '#ffffff',
  primaryContainer:          '#fc536d',
  onPrimaryContainer:        '#ffffff',

  secondary:                 '#0f3460',
  onSecondary:               '#ffffff',
  secondaryContainer:        '#294a77',
  onSecondaryContainer:      '#9bbaee',

  tertiary:                  '#16213e',
  onTertiary:                '#e2e0fc',
  tertiaryContainer:         '#1e2946',

  background:                '#111125',
  onBackground:              '#e2e0fc',
  surface:                   '#111125',
  surfaceDim:                '#111125',
  surfaceBright:             '#37374d',
  onSurface:                 '#e2e0fc',
  onSurfaceVariant:          '#e2bebf',
  onSurfaceBright:           '#ffffff',
  surfaceVariant:            '#333348',
  surfaceContainerLowest:    '#0c0c1f',
  surfaceContainerLow:       '#1a1a2e',
  surfaceContainer:          '#1e1e32',
  surfaceContainerHigh:      '#28283d',
  surfaceContainerHighest:   '#333348',

  outline:                   '#a9898a',
  outlineVariant:            '#5a4042',

  error:                     '#ffb4ab',
  onError:                   '#690005',
  errorContainer:            '#93000a',

  success:                   '#00d1ff',
  gold:                      '#ffd700',
  whatsapp:                  '#25d366',
} as const;

export const spacing = {
  xs:              4,
  sm:              8,
  md:              16,
  lg:              24,
  xl:              32,
  gutter:          12,
  containerMargin: 16,
} as const;

export const radius = {
  sm:   2,
  md:   6,
  lg:   8,
  xl:   12,
  full: 9999,
} as const;

export const shadow = {
  neonPrimary: {
    shadowColor:   '#e94560',
    shadowOffset:  { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius:  15,
    elevation:     8,
  },
  neonPrimaryLg: {
    shadowColor:   '#e94560',
    shadowOffset:  { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius:  20,
    elevation:     12,
  },
  cta: {
    shadowColor:   '#e94560',
    shadowOffset:  { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius:  20,
    elevation:     10,
  },
  nav: {
    shadowColor:   '#e94560',
    shadowOffset:  { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius:  12,
    elevation:     12,
  },
  fab: {
    shadowColor:   '#e94560',
    shadowOffset:  { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius:  20,
    elevation:     16,
  },
  whatsapp: {
    shadowColor:   '#25d366',
    shadowOffset:  { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius:  24,
    elevation:     12,
  },
} as const;

// Moti / Reanimated animation presets
export const EASE_PREMIUM    = 'easeOut' as const;
export const DURATION_ENTER  = 700;
export const DURATION_EXIT   = 200;
export const STAGGER_DELAY   = 90;

export const blurSlideUp = {
  from:     { opacity: 0, translateY: 28 },
  animate:  { opacity: 1, translateY: 0 },
  transition: { type: 'timing', duration: DURATION_ENTER } as const,
};
