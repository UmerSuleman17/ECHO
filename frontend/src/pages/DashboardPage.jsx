import React from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Alert,
} from '@mui/material';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { ECHO_COLORS } from '../theme/theme';
import HumanAvatar from '../components/HumanAvatar';

function StatCard({ title, value, subtitle, icon, color }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary, fontWeight: 500 }}>
              {title}
            </Typography>
            <Typography variant="h4" sx={{ mt: 0.75, mb: 0.5, color: ECHO_COLORS.textPrimary }}>
              {value}
            </Typography>
            <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>
              {subtitle}
            </Typography>
          </Box>
          <Box
            sx={{
              p: 1.25,
              borderRadius: 2.5,
              backgroundColor: `${color}20`,
              color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage({ dashboard, onNavigate, error }) {
  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  const stats = dashboard || {
    totalProfiles: 0,
    totalSimulations: 0,
    totalScenarios: 5,
    attributeAverages: { fear: 0, trust: 0, stress: 0, energy: 0, curiosity: 0 },
    scenarioStats: [],
    recentActivity: [],
    profiles: [],
  };

  const radarData = [
    { trait: 'Fear', value: Math.round(stats.attributeAverages?.fear || 0) },
    { trait: 'Trust', value: Math.round(stats.attributeAverages?.trust || 0) },
    { trait: 'Stress', value: Math.round(stats.attributeAverages?.stress || 0) },
    { trait: 'Energy', value: Math.round(stats.attributeAverages?.energy || 0) },
    { trait: 'Curiosity', value: Math.round(stats.attributeAverages?.curiosity || 0) },
  ];

  const latestSim = stats.recentActivity?.[0];

  return (
    <Stack spacing={3}>
      {/* Welcome Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4">Welcome to ECHO Behavioral Intelligence</Typography>
          <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary, mt: 0.25 }}>
            Explore virtual human profiles, run deterministic C++17 simulations, and inspect how small trait shifts alter decisions.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.25}>
          <Button variant="contained" startIcon={<PlayArrowRoundedIcon />} onClick={() => onNavigate('simulate')}>
            Run Simulation
          </Button>
          <Button variant="outlined" color="secondary" startIcon={<AutoAwesomeRoundedIcon />} onClick={() => onNavigate('butterfly')}>
            Butterfly Effect
          </Button>
          <Button variant="outlined" startIcon={<PersonAddRoundedIcon />} onClick={() => onNavigate('profiles')}>
            Create Profile
          </Button>
        </Stack>
      </Box>

      {/* Overview: Four Statistic Cards */}
      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Total Human Profiles"
            value={stats.totalProfiles}
            subtitle="Active virtual individuals"
            icon={<PeopleAltRoundedIcon />}
            color={ECHO_COLORS.primary}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Total Simulations"
            value={stats.totalSimulations}
            subtitle="Recorded C++ engine runs"
            icon={<PlayArrowRoundedIcon />}
            color={ECHO_COLORS.success}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Available Scenarios"
            value={stats.totalScenarios}
            subtitle="Predefined decision contexts"
            icon={<MenuBookRoundedIcon />}
            color={ECHO_COLORS.violet}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Recent Activity"
            value={latestSim ? latestSim.actionName.slice(0, 18) : 'None yet'}
            subtitle={latestSim ? `${latestSim.profileName} · ${latestSim.timestamp}` : 'Run a simulation to begin'}
            icon={<HistoryRoundedIcon />}
            color={ECHO_COLORS.primary}
          />
        </Grid>
      </Grid>

      {/* Behavioral Insights: Radar + Quick-Access Virtual Human Identity Cards */}
      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" gutterBottom>
                Behavioral Insights — Population Radar
              </Typography>
              <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary, mb: 1.5 }}>
                Mean 5-axis psychological trait profile across active virtual individuals
              </Typography>
              <Box sx={{ height: 290 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(148,163,184,0.22)" />
                    <PolarAngleAxis dataKey="trait" tick={{ fill: ECHO_COLORS.textPrimary, fontSize: 12 }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 10 }} />
                    <Radar
                      name="Mean Level"
                      dataKey="value"
                      stroke={ECHO_COLORS.primary}
                      fill={ECHO_COLORS.violet}
                      fillOpacity={0.32}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: ECHO_COLORS.elevated, borderColor: ECHO_COLORS.border, color: '#fff' }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={7}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                <Box>
                  <Typography variant="h6">Virtual Human Identity Cards</Typography>
                  <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary }}>
                    Live expressions reflect each individual&apos;s current emotional state
                  </Typography>
                </Box>
                <Button size="small" onClick={() => onNavigate('profiles')}>
                  Manage All
                </Button>
              </Box>
              <Stack spacing={1.25}>
                {stats.profiles.slice(0, 4).map((p) => (
                  <Box
                    key={p.id}
                    sx={{
                      p: 1.4,
                      borderRadius: 2.5,
                      backgroundColor: 'rgba(255,255,255,0.025)',
                      border: `1px solid ${ECHO_COLORS.border}`,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 1.5,
                      '&:hover': { borderColor: 'rgba(34,211,238,0.4)' },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                      <HumanAvatar profile={p} size={46} />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body1" noWrap sx={{ fontWeight: 600 }}>
                          {p.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>
                          ID #{p.id} · The {p.archetype} · Fear {p.fear} · Stress {p.stress} · Curio {p.curiosity} · Exp {p.experience >= 0 ? `+${p.experience}` : p.experience}
                        </Typography>
                      </Box>
                    </Box>
                    <Chip
                      size="small"
                      label={`${p.decisionsMade} ${p.decisionsMade === 1 ? 'run' : 'runs'}`}
                      variant="outlined"
                      sx={{ borderColor: ECHO_COLORS.primary, color: ECHO_COLORS.primary }}
                    />
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Scenario Insights & Recent Activity */}
      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" gutterBottom>
                Scenario Insights
              </Typography>
              <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary, mb: 2 }}>
                Simulation volume across the five predefined ECHO scenarios
              </Typography>
              <Box sx={{ height: 270 }}>
                {stats.totalSimulations === 0 ? (
                  <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary }}>
                      No simulations recorded yet. Run a simulation to populate scenario statistics.
                    </Typography>
                  </Box>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.scenarioStats} margin={{ top: 10, right: 20, left: 25, bottom: 32 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                      <XAxis dataKey="name" tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 11 }} interval={0} angle={-12} textAnchor="end" />
                      <YAxis allowDecimals={false} tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: ECHO_COLORS.elevated, borderColor: ECHO_COLORS.border, color: '#fff' }}
                      />
                      <Bar dataKey="count" name="Simulations" fill={ECHO_COLORS.primary} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6">Recent Simulation Activity</Typography>
                <Button size="small" onClick={() => onNavigate('history')}>
                  Full Timeline
                </Button>
              </Box>
              {stats.recentActivity?.length === 0 ? (
                <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary, py: 3 }}>
                  No saved simulations found in history.
                </Typography>
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Profile</TableCell>
                      <TableCell>Scenario</TableCell>
                      <TableCell>Predicted Outcome</TableCell>
                      <TableCell>Timestamp</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stats.recentActivity.slice(0, 6).map((row) => (
                      <TableRow key={row.index} hover>
                        <TableCell sx={{ fontWeight: 500 }}>{row.profileName}</TableCell>
                        <TableCell>{row.scenarioName}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={row.actionName}
                            sx={{ backgroundColor: 'rgba(16,185,129,0.14)', color: ECHO_COLORS.success, fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell sx={{ color: ECHO_COLORS.textSecondary, fontSize: '0.78rem' }}>
                          {row.timestamp}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}
