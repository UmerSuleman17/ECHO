import { createTheme } from '@mui/material/styles';

export const ECHO_COLORS = {
  background: '#0B1120',
  surface: '#151F33',
  elevated: '#1E293B',
  primary: '#22D3EE',     // Electric Cyan (primary actions & active states)
  violet: '#8B5CF6',      // Violet (behavioral analytics & Butterfly Effect)
  success: '#10B981',     // Success green
  warning: '#F59E0B',     // Meaningful warning
  danger: '#EF4444',      // Meaningful danger
  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  border: 'rgba(148, 163, 184, 0.16)',
  cyanGlow: '0 0 14px rgba(34, 211, 238, 0.28)',
};

const theme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: ECHO_COLORS.background,
      paper: ECHO_COLORS.surface,
    },
    primary: {
      main: ECHO_COLORS.primary,
      contrastText: '#081221',
    },
    secondary: {
      main: ECHO_COLORS.violet,
      contrastText: '#FFFFFF',
    },
    success: {
      main: ECHO_COLORS.success,
    },
    warning: {
      main: ECHO_COLORS.warning,
    },
    error: {
      main: ECHO_COLORS.danger,
    },
    text: {
      primary: ECHO_COLORS.textPrimary,
      secondary: ECHO_COLORS.textSecondary,
    },
    divider: ECHO_COLORS.border,
  },
  typography: {
    fontFamily: '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
    h4: {
      fontSize: '1.65rem',
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h6: {
      fontSize: '1.1rem',
      fontWeight: 600,
    },
    body1: {
      fontSize: '0.9375rem',
    },
    body2: {
      fontSize: '0.84rem',
    },
  },
  shape: {
    borderRadius: 14,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: `1px solid ${ECHO_COLORS.border}`,
          transition: 'border-color 180ms ease, box-shadow 180ms ease',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: ECHO_COLORS.surface,
          border: `1px solid ${ECHO_COLORS.border}`,
          borderRadius: 14,
          boxShadow: 'none',
          transition: 'border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: ECHO_COLORS.elevated,
          border: `1px solid ${ECHO_COLORS.border}`,
          borderRadius: 16,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 10,
          transition: 'all 180ms ease',
        },
        containedPrimary: {
          backgroundColor: ECHO_COLORS.primary,
          color: '#061325',
          '&:hover': {
            backgroundColor: '#38BDF8',
            boxShadow: ECHO_COLORS.cyanGlow,
          },
        },
      },
    },
    MuiSlider: {
      styleOverrides: {
        root: {
          color: ECHO_COLORS.primary,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: ECHO_COLORS.border,
        },
        head: {
          color: ECHO_COLORS.textSecondary,
          fontWeight: 600,
          fontSize: '0.76rem',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        },
      },
    },
  },
});

export default theme;
