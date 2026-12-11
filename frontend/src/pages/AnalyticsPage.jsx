import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Chip,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ECHO_COLORS } from '../theme/theme';
import { echoApi } from '../api/client';

const CHART_COLORS = ['#3478F6', '#16B894', '#F5A623', '#E45B68', '#A78BFA', '#38BDF8', '#FB7185'];

export default function AnalyticsPage({ profiles, onNotify }) {
  const [globalData, setGlobalData] = useState(null);
  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [profileAnalysis, setProfileAnalysis] = useState(null);

  useEffect(() => {
    echoApi
      .getGlobalAnalysis()
      .then(setGlobalData)
      .catch((err) => onNotify(err.message, 'error'));
  }, []);

  useEffect(() => {
    if (!selectedProfileId && profiles.length > 0) {
      setSelectedProfileId(profiles[0].id);
    }
  }, [profiles]);

  useEffect(() => {
    if (!selectedProfileId) return;
    echoApi
      .getProfileAnalysis(selectedProfileId)
      .then(setProfileAnalysis)
      .catch((err) => onNotify(err.message, 'error'));
  }, [selectedProfileId]);

  const radarData = globalData
    ? [
        { trait: 'Fear', value: Math.round(globalData.populationRadar?.fear || 0) },
        { trait: 'Trust', value: Math.round(globalData.populationRadar?.trust || 0) },
        { trait: 'Stress', value: Math.round(globalData.populationRadar?.stress || 0) },
        { trait: 'Energy', value: Math.round(globalData.populationRadar?.energy || 0) },
        { trait: 'Curiosity', value: Math.round(globalData.populationRadar?.curiosity || 0) },
      ]
    : [];

  const hasHistory = (globalData?.totalSimulations || 0) > 0;

  return (
    <Stack spacing={3}>
      {/* Global Charts */}
      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" gutterBottom>
                Population Behavioral Radar
              </Typography>
              <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary, mb: 1 }}>
                Mean attribute distribution across active profiles
              </Typography>
              <Box sx={{ height: 270 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(155,170,192,0.22)" />
                    <PolarAngleAxis dataKey="trait" tick={{ fill: ECHO_COLORS.textPrimary, fontSize: 12 }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 10 }} />
                    <Radar dataKey="value" stroke={ECHO_COLORS.primary} fill={ECHO_COLORS.primary} fillOpacity={0.35} />
                    <Tooltip contentStyle={{ backgroundColor: ECHO_COLORS.elevated, borderColor: ECHO_COLORS.border }} />
                  </RadarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" gutterBottom>
                Decision Distribution (Donut)
              </Typography>
              <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary, mb: 1 }}>
                Share of predicted outcomes across saved simulations
              </Typography>
              <Box sx={{ height: 270 }}>
                {!hasHistory ? (
                  <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary }}>
                      No simulation records yet.
                    </Typography>
                  </Box>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={globalData.decisionDistribution}
                        dataKey="count"
                        nameKey="name"
                        innerRadius={52}
                        outerRadius={88}
                        paddingAngle={3}
                      >
                        {globalData.decisionDistribution.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: ECHO_COLORS.elevated, borderColor: ECHO_COLORS.border }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" gutterBottom>
                Scenario Usage (Horizontal Bar)
              </Typography>
              <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary, mb: 1 }}>
                Total runs per predefined scenario
              </Typography>
              <Box sx={{ height: 270 }}>
                {!hasHistory ? (
                  <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary }}>
                      No simulation records yet.
                    </Typography>
                  </Box>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={globalData.scenarioUsage} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(155,170,192,0.14)" />
                      <XAxis type="number" allowDecimals={false} tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 11 }} />
                      <YAxis type="category" dataKey="name" width={135} tick={{ fill: ECHO_COLORS.textPrimary, fontSize: 11 }} />
                      <Tooltip contentStyle={{ backgroundColor: ECHO_COLORS.elevated, borderColor: ECHO_COLORS.border }} />
                      <Bar dataKey="count" name="Simulations" fill={ECHO_COLORS.success} radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Activity Trends Over Time */}
      <Card>
        <CardContent sx={{ p: 2.5 }}>
          <Typography variant="h6" gutterBottom>
            Simulation Emotional State Trends Over Time
          </Typography>
          <Box sx={{ height: 270 }}>
            {!hasHistory ? (
              <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary }}>
                  Run and save simulations to track Fear, Stress, and Energy trajectories over time.
                </Typography>
              </Box>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={globalData.activityTimeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(155,170,192,0.14)" />
                  <XAxis dataKey="index" tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: ECHO_COLORS.elevated, borderColor: ECHO_COLORS.border }} />
                  <Legend />
                  <Line type="monotone" dataKey="fear" name="Fear" stroke={ECHO_COLORS.danger} strokeWidth={2} />
                  <Line type="monotone" dataKey="stress" name="Stress" stroke={ECHO_COLORS.warning} strokeWidth={2} />
                  <Line type="monotone" dataKey="energy" name="Energy" stroke={ECHO_COLORS.primary} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Per-Profile Analysis & Experience Impact */}
      <Card>
        <CardContent sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2 }}>
            <Box>
              <Typography variant="h6">Individual Pattern &amp; Experience Impact Analysis</Typography>
              <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary }}>
                Inspect repeat rate, state shifts, and how Novice (-40), Neutral (0), and Veteran (+40) experience tiers alter decisions
              </Typography>
            </Box>
            <FormControl size="small" sx={{ minWidth: 260 }}>
              <InputLabel>Select Profile</InputLabel>
              <Select
                value={selectedProfileId}
                label="Select Profile"
                onChange={(e) => setSelectedProfileId(e.target.value)}
              >
                {profiles.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    #{p.id} — {p.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {profileAnalysis && (
            <Stack spacing={2.5}>
              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                <Chip label={`Recorded Decisions: ${profileAnalysis.totalDecisions}`} color="primary" variant="outlined" />
                <Chip label={`Repeat Rate: ${Number(profileAnalysis.repeatRate || 0).toFixed(1)}%`} color="success" variant="outlined" />
              </Stack>

              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                  Experience Impact Matrix (-40 / 0 / +40 Tiers)
                </Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Scenario</TableCell>
                      <TableCell>Novice (-40 Exp)</TableCell>
                      <TableCell>Neutral (0 Exp)</TableCell>
                      <TableCell>Veteran (+40 Exp)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {profileAnalysis.experienceImpact.map((row) => (
                      <TableRow key={row.scenarioId} hover>
                        <TableCell sx={{ fontWeight: 600 }}>{row.scenarioName}</TableCell>
                        <TableCell>{row.noviceAction} ({row.noviceScore})</TableCell>
                        <TableCell>{row.neutralAction} ({row.neutralScore})</TableCell>
                        <TableCell sx={{ color: ECHO_COLORS.success, fontWeight: 600 }}>
                          {row.veteranAction} ({row.veteranScore})
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </Stack>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}
