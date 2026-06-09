/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Primary — Pitch Red. DESIGN.md #E94560. Stitch export had this wrong (#ffb2b7).
        primary:                    '#e94560',
        'on-primary':               '#ffffff',
        'primary-container':        '#fc536d',
        'on-primary-container':     '#ffffff',
        'inverse-primary':          '#b71d3f',

        // Secondary — Electric Blue
        secondary:                  '#0f3460',
        'on-secondary':             '#ffffff',
        'secondary-container':      '#294a77',
        'on-secondary-container':   '#9bbaee',

        // Tertiary — Locker Room
        tertiary:                   '#16213e',
        'on-tertiary':              '#e2e0fc',
        'tertiary-container':       '#1e2946',
        'on-tertiary-container':    '#bbc5eb',

        // Surfaces — Stadium Shadows
        background:                 '#111125',
        'on-background':            '#e2e0fc',
        surface:                    '#111125',
        'surface-dim':              '#111125',
        'surface-bright':           '#37374d',
        'on-surface':               '#e2e0fc',
        'on-surface-variant':       '#e2bebf',
        'on-surface-bright':        '#ffffff',
        'surface-variant':          '#333348',
        'surface-container-lowest': '#0c0c1f',
        'surface-container-low':    '#1a1a2e',
        'surface-container':        '#1e1e32',
        'surface-container-high':   '#28283d',
        'surface-container-highest':'#333348',
        'inverse-surface':          '#e2e0fc',
        'inverse-on-surface':       '#2f2e43',

        outline:                    '#a9898a',
        'outline-variant':          '#5a4042',

        error:                      '#ffb4ab',
        'on-error':                 '#690005',
        'error-container':          '#93000a',

        // Functional
        success:                    '#00d1ff',
        gold:                       '#ffd700',
        whatsapp:                   '#25d366',
        'on-whatsapp':              '#ffffff',
      },

      fontFamily: {
        display:               ['Anton_400Regular'],
        'headline-lg':         ['Anton_400Regular'],
        'headline-lg-mobile':  ['Anton_400Regular'],
        'headline-md':         ['Anton_400Regular'],
        'title-lg':            ['ArchivoNarrow_700Bold'],
        'body-lg':             ['ArchivoNarrow_400Regular'],
        'body-md':             ['ArchivoNarrow_400Regular'],
        'label-lg':            ['ArchivoNarrow_600SemiBold'],
        'label-sm':            ['ArchivoNarrow_500Medium'],
      },

      fontSize: {
        'display':            ['48px', { lineHeight: '48px' }],
        'headline-lg':        ['32px', { lineHeight: '36px' }],
        'headline-lg-mobile': ['28px', { lineHeight: '32px' }],
        'headline-md':        ['24px', { lineHeight: '28px' }],
        'title-lg':           ['20px', { lineHeight: '24px' }],
        'body-lg':            ['18px', { lineHeight: '26px' }],
        'body-md':            ['16px', { lineHeight: '22px' }],
        'label-lg':           ['14px', { lineHeight: '18px' }],
        'label-sm':           ['12px', { lineHeight: '16px' }],
        'score-lg':           ['32px', { lineHeight: '32px' }],
        'brand':              ['22px', { lineHeight: '26px' }],
      },

      spacing: {
        'xs':               4,
        'sm':               8,
        'md':               16,
        'lg':               24,
        'xl':               32,
        'unit':             4,
        'gutter':           12,
        'container-margin': 16,
      },

      borderRadius: {
        DEFAULT: 2,
        sm:      2,
        md:      6,
        lg:      8,
        xl:      12,
        full:    9999,
      },
    },
  },
  plugins: [],
};
