import React from 'react';
import {
  AppBar,
  Box,
  Chip,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  useMediaQuery,
  IconButton,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import PlayCircleFilledWhiteRoundedIcon from '@mui/icons-material/PlayCircleFilledWhiteRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import CompareArrowsRoundedIcon from '@mui/icons-material/CompareArrowsRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import PsychologyRoundedIcon from '@mui/icons-material/PsychologyRounded';
import FiberManualRecordRoundedIcon from '@mui/icons-material/FiberManualRecordRounded';
import { ECHO_COLORS } from '../theme/theme';

const DRAWER_WIDTH = 252;

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: <DashboardRoundedIcon /> },
  { id: 'profiles', label: 'Human Profiles', icon: <PeopleAltRoundedIcon /> },
  { id: 'scenarios', label: 'Scenario Library', icon: <MenuBookRoundedIcon /> },
  { id: 'simulate', label: 'Run Simulation', icon: <PlayCircleFilledWhiteRoundedIcon /> },
  { id: 'butterfly', label: 'Butterfly Effect', icon: <AutoAwesomeRoundedIcon /> },
  { id: 'compare', label: 'Compare Profiles', icon: <CompareArrowsRoundedIcon /> },
  { id: 'analytics', label: 'Behavioral Analytics', icon: <InsightsRoundedIcon /> },
  { id: 'history', label: 'Simulation History', icon: <HistoryRoundedIcon /> },
  { id: 'reports', label: 'Reports', icon: <DescriptionRoundedIcon /> },
  { id: 'settings', label: 'Settings', icon: <SettingsRoundedIcon /> },
];

export default function Layout({ activePage, onNavigate, engineOnline, children }) {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const currentNav = NAV_ITEMS.find((item) => item.id === activePage) || NAV_ITEMS[0];

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#0C1322',
        borderRight: `1px solid ${ECHO_COLORS.border}`,
      }}
    >
      {/* Brand Header */}
      <Box sx={{ p: 2.5, borderBottom: `1px solid ${ECHO_COLORS.border}` }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2.5,
              background: `linear-gradient(135deg, ${ECHO_COLORS.primary} 0%, ${ECHO_COLORS.violet} 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: ECHO_COLORS.cyanGlow,
            }}
          >
            <PsychologyRoundedIcon sx={{ color: '#061325', fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ lineHeight: 1.1, fontWeight: 700, color: ECHO_COLORS.textPrimary }}>
              ECHO <Typography component="span" sx={{ color: ECHO_COLORS.primary, fontSize: '0.8rem', fontWeight: 700 }}>2.0</Typography>
            </Typography>
            <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary, display: 'block' }}>
              Behavioral Intelligence
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Navigation List */}
      <List sx={{ px: 1.5, py: 2, flex: 1, overflowY: 'auto' }}>
        {NAV_ITEMS.map((item) => {
          const selected = item.id === activePage;
          const isVioletSection = item.id === 'butterfly' || item.id === 'analytics';
          const activeColor = isVioletSection ? ECHO_COLORS.violet : ECHO_COLORS.primary;
          return (
            <ListItemButton
              key={item.id}
              selected={selected}
              onClick={() => {
                onNavigate(item.id);
                setMobileOpen(false);
              }}
              sx={{
                mb: 0.6,
                borderRadius: 2.25,
                py: 1.05,
                px: 1.5,
                transition: 'all 180ms ease',
                color: selected ? ECHO_COLORS.textPrimary : ECHO_COLORS.textSecondary,
                backgroundColor: selected
                  ? (isVioletSection ? 'rgba(139, 92, 246, 0.16)' : 'rgba(34, 211, 238, 0.14)')
                  : 'transparent',
                borderLeft: selected ? `3px solid ${activeColor}` : '3px solid transparent',
                boxShadow: selected ? `0 0 12px ${isVioletSection ? 'rgba(139,92,246,0.18)' : 'rgba(34,211,238,0.15)'}` : 'none',
                '&.Mui-selected': {
                  backgroundColor: isVioletSection ? 'rgba(139, 92, 246, 0.18)' : 'rgba(34, 211, 238, 0.15)',
                  '&:hover': {
                    backgroundColor: isVioletSection ? 'rgba(139, 92, 246, 0.24)' : 'rgba(34, 211, 238, 0.22)',
                  },
                },
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  color: ECHO_COLORS.textPrimary,
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 36,
                  color: selected ? activeColor : ECHO_COLORS.textSecondary,
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: '0.88rem',
                  fontWeight: selected ? 600 : 500,
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      {/* Sidebar Footer */}
      <Box sx={{ p: 2, borderTop: `1px solid ${ECHO_COLORS.border}` }}>
        <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary, fontStyle: 'italic', display: 'block', lineHeight: 1.4 }}>
          &ldquo;Every Decision Leaves a Pattern. Every Pattern Tells a Story.&rdquo;
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: ECHO_COLORS.background }}>
      {/* Sidebar */}
      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        {isDesktop ? (
          <Drawer
            variant="permanent"
            open
            sx={{
              '& .MuiDrawer-paper': {
                width: DRAWER_WIDTH,
                boxSizing: 'border-box',
                border: 'none',
              },
            }}
          >
            {drawerContent}
          </Drawer>
        ) : (
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{
              '& .MuiDrawer-paper': {
                width: DRAWER_WIDTH,
                boxSizing: 'border-box',
              },
            }}
          >
            {drawerContent}
          </Drawer>
        )}
      </Box>

      {/* Main Content */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            backgroundColor: 'rgba(16, 24, 39, 0.9)',
            backdropFilter: 'blur(8px)',
            borderBottom: `1px solid ${ECHO_COLORS.border}`,
          }}
        >
          <Toolbar sx={{ justifyContent: 'space-between', minHeight: 62 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              {!isDesktop && (
                <IconButton color="inherit" onClick={() => setMobileOpen(true)} edge="start">
                  <MenuRoundedIcon />
                </IconButton>
              )}
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600, color: ECHO_COLORS.textPrimary, lineHeight: 1.2 }}>
                  {currentNav.label}
                </Typography>
                <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>
                  ECHO Human Behavior &amp; Decision Simulation System
                </Typography>
              </Box>
            </Box>

            <Chip
              size="small"
              icon={
                <FiberManualRecordRoundedIcon
                  sx={{
                    fontSize: '11px !important',
                    color: `${engineOnline ? ECHO_COLORS.success : ECHO_COLORS.danger} !important`,
                  }}
                />
              }
              label={engineOnline ? 'C++17 Core Engine Online' : 'C++17 Engine Offline'}
              sx={{
                backgroundColor: engineOnline ? 'rgba(22, 184, 148, 0.12)' : 'rgba(228, 91, 104, 0.15)',
                color: engineOnline ? ECHO_COLORS.success : ECHO_COLORS.danger,
                border: `1px solid ${engineOnline ? 'rgba(22, 184, 148, 0.35)' : 'rgba(228, 91, 104, 0.35)'}`,
                fontWeight: 600,
              }}
            />
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 3 }, maxWidth: 1480, width: '100%', mx: 'auto' }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
