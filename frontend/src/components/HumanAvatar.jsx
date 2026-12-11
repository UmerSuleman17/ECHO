import React from 'react';
import { Box, Chip, Tooltip } from '@mui/material';
import { ECHO_COLORS } from '../theme/theme';

export function getExpressionState(profile = {}) {
  const fear = profile.fear ?? 50;
  const stress = profile.stress ?? 50;
  const curiosity = profile.curiosity ?? 50;
  const trust = profile.trust ?? 50;
  const energy = profile.energy ?? 50;

  if (fear >= 70 || stress >= 75) {
    return {
      key: 'alert',
      label: 'Tense / Alert',
      color: ECHO_COLORS.danger,
      bg: 'rgba(239, 68, 68, 0.14)',
    };
  }
  if (curiosity >= 75 && fear < 65) {
    return {
      key: 'curious',
      label: 'Inquisitive',
      color: ECHO_COLORS.violet,
      bg: 'rgba(139, 92, 246, 0.16)',
    };
  }
  if (trust >= 75 && stress < 60) {
    return {
      key: 'trusting',
      label: 'Open / Trusting',
      color: ECHO_COLORS.success,
      bg: 'rgba(16, 185, 129, 0.15)',
    };
  }
  if (energy >= 70 && fear <= 40) {
    return {
      key: 'confident',
      label: 'Composed',
      color: ECHO_COLORS.primary,
      bg: 'rgba(34, 211, 238, 0.15)',
    };
  }
  return {
    key: 'analytical',
    label: 'Analytical',
    color: ECHO_COLORS.primary,
    bg: 'rgba(34, 211, 238, 0.12)',
  };
}

export default function HumanAvatar({ profile, size = 58, showBadge = false }) {
  const state = getExpressionState(profile);

  return (
    <Box sx={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 0.75 }}>
      <Tooltip title={`Expression: ${state.label} (Fear ${profile?.fear ?? 0}, Stress ${profile?.stress ?? 0}, Curiosity ${profile?.curiosity ?? 0})`} arrow>
        <Box
          sx={{
            width: size,
            height: size,
            borderRadius: '50%',
            backgroundColor: state.bg,
            border: `2px solid ${state.color}`,
            boxShadow: `0 0 12px ${state.color}33`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'all 180ms ease',
          }}
        >
          <svg
            width={size * 0.76}
            height={size * 0.76}
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label={state.label}
          >
            {/* Shoulders / Abstract Silhouette */}
            <path
              d="M14 57C14 46.5 22 41 32 41C42 41 50 46.5 50 57"
              fill={state.color}
              fillOpacity="0.22"
              stroke={state.color}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Head */}
            <circle
              cx="32"
              cy="24"
              r="12.5"
              fill="#0B1120"
              stroke={state.color}
              strokeWidth="2.2"
            />

            {/* Eyebrows based on expression */}
            {state.key === 'alert' && (
              <>
                <path d="M24 19.5L29 17.5" stroke={state.color} strokeWidth="1.8" strokeLinecap="round" />
                <path d="M40 19.5L35 17.5" stroke={state.color} strokeWidth="1.8" strokeLinecap="round" />
              </>
            )}
            {state.key === 'curious' && (
              <>
                <path d="M24 19L29 18.5" stroke={state.color} strokeWidth="1.8" strokeLinecap="round" />
                <path d="M35 17.2C36.8 16 39 16.5 40 18" stroke={state.color} strokeWidth="1.8" strokeLinecap="round" />
              </>
            )}
            {(state.key === 'confident' || state.key === 'trusting') && (
              <>
                <path d="M24.5 18.5Q27 17.2 29.2 18.5" stroke={state.color} strokeWidth="1.7" strokeLinecap="round" />
                <path d="M34.8 18.5Q37 17.2 39.5 18.5" stroke={state.color} strokeWidth="1.7" strokeLinecap="round" />
              </>
            )}
            {state.key === 'analytical' && (
              <>
                <line x1="24.5" y1="18.5" x2="29.5" y2="18.5" stroke={state.color} strokeWidth="1.7" strokeLinecap="round" />
                <line x1="34.5" y1="18.5" x2="39.5" y2="18.5" stroke={state.color} strokeWidth="1.7" strokeLinecap="round" />
              </>
            )}

            {/* Eyes */}
            {state.key === 'alert' ? (
              <>
                <circle cx="27" cy="23" r="2.4" fill="#F1F5F9" />
                <circle cx="37" cy="23" r="2.4" fill="#F1F5F9" />
                <circle cx="27" cy="23" r="1.1" fill="#0B1120" />
                <circle cx="37" cy="23" r="1.1" fill="#0B1120" />
              </>
            ) : (
              <>
                <circle cx="27" cy="23" r="1.9" fill="#F1F5F9" />
                <circle cx="37" cy="23" r="1.9" fill="#F1F5F9" />
              </>
            )}

            {/* Mouth based on expression */}
            {state.key === 'alert' && (
              <path
                d="M27.5 30.5Q29.7 28.5 32 30.2Q34.3 31.8 36.5 29.8"
                stroke="#F1F5F9"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
              />
            )}
            {state.key === 'curious' && (
              <circle cx="33.5" cy="30" r="1.8" stroke="#F1F5F9" strokeWidth="1.7" fill="none" />
            )}
            {(state.key === 'confident' || state.key === 'trusting') && (
              <path
                d="M27.2 29.2Q32 33 36.8 29.2"
                stroke="#F1F5F9"
                strokeWidth="1.9"
                strokeLinecap="round"
                fill="none"
              />
            )}
            {state.key === 'analytical' && (
              <line x1="28" y1="30" x2="36" y2="30" stroke="#F1F5F9" strokeWidth="1.8" strokeLinecap="round" />
            )}
          </svg>
        </Box>
      </Tooltip>
      {showBadge && (
        <Chip
          size="small"
          label={state.label}
          sx={{
            height: 20,
            fontSize: '0.68rem',
            fontWeight: 600,
            backgroundColor: state.bg,
            color: state.color,
            border: `1px solid ${state.color}44`,
          }}
        />
      )}
    </Box>
  );
}
