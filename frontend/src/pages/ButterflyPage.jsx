import React, { useState, useEffect } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import ScienceRoundedIcon from '@mui/icons-material/ScienceRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { ECHO_COLORS } from '../theme/theme';
import { echoApi } from '../api/client';

const FACTOR_OPTIONS = [
  { key: 'fear', label: 'Fear Level', min: 0, max: 100 },
  { key: 'trust', label: 'Trust Level', min: 0, max: 100 },
  { key: 'stress', label: 'Stress Level', min: 0, max: 100 },
  { key: 'energy', label: 'Energy Level', min: 0, max: 100 },
  { key: 'curiosity', label: 'Curiosity Level', min: 0, max: 100 },
  { key: 'experience', label: 'Previous Experience', min: -50, max: 50 },
];

export default function ButterflyPage({ profiles, scenarios, onRefresh, onNotify }) {
  const [profileId, setProfileId] = useState('');
  const [scenarioId, setScenarioId] = useState('');
  const [factor, setFactor] = useState('fear');
  const [newValue, setNewValue] = useState(15);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!profileId && profiles.length > 0) setProfileId(profiles[0].id);
  }, [profiles]);

  useEffect(() => {
    if (!scenarioId && scenarios.length > 0) setScenarioId(scenarios[0].id);
  }, [scenarios]);

  const selectedProfile = profiles.find((p) => p.id === Number(profileId));
  const factorMeta = FACTOR_OPTIONS.find((f) => f.key === factor) || FACTOR_OPTIONS[0];
  const originalVal = selectedProfile ? selectedProfile[factor] : 0;

  const runComparison = async ({ benchmark = false, saveToHistory = false, saveReport = false } = {}) => {
    setLoading(true);
    try {
      const payload = benchmark
        ? { benchmark: true, saveToHistory, saveReport }
        : {
            profileId: Number(profileId),
            scenarioId: Number(scenarioId),
            factor,
            newValue: Number(newValue),
            saveToHistory,
            saveReport,
          };
      const data = await echoApi.runButterfly(payload);
      setResult(data);
      if (saveToHistory || saveReport) {
        await onRefresh();
      }
      if (saveReport && data.reportFilename) {
        onNotify(`Butterfly report saved as ${data.reportFilename}`, 'success');
      }
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2, mb: 2 }}>
            <Box>
              <Typography variant="h6">Controlled Butterfly Effect Simulator</Typography>
              <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary }}>
                Modify one behavioral variable while keeping all other attributes and scenario conditions identical (original profile is never overwritten).
              </Typography>
            </Box>
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<ScienceRoundedIcon />}
              onClick={() => runComparison({ benchmark: true })}
              disabled={loading}
            >
              Run PRD Benchmark (Scenario 3)
            </Button>
          </Box>

          <Grid container spacing={2.5} alignItems="center">
            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Human Profile</InputLabel>
                <Select value={profileId} label="Human Profile" onChange={(e) => setProfileId(e.target.value)}>
                  {profiles.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      #{p.id} — {p.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Scenario</InputLabel>
                <Select value={scenarioId} label="Scenario" onChange={(e) => setScenarioId(e.target.value)}>
                  {scenarios.map((s) => (
                    <MenuItem key={s.id} value={s.id}>
                      #{s.id} — {s.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Single Factor to Modify</InputLabel>
                <Select
                  value={factor}
                  label="Single Factor to Modify"
                  onChange={(e) => {
                    const k = e.target.value;
                    setFactor(k);
                    if (selectedProfile) setNewValue(selectedProfile[k]);
                  }}
                >
                  {FACTOR_OPTIONS.map((opt) => (
                    <MenuItem key={opt.key} value={opt.key}>{opt.label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={8}>
              <Box sx={{ px: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">
                    Original {factorMeta.label}: <strong>{originalVal}</strong> → Modified Value:{' '}
                    <strong style={{ color: ECHO_COLORS.primary }}>{newValue}</strong>{' '}
                    ({newValue - originalVal >= 0 ? `+${newValue - originalVal}` : newValue - originalVal})
                  </Typography>
                </Box>
                <Slider
                  value={newValue}
                  min={factorMeta.min}
                  max={factorMeta.max}
                  onChange={(_, val) => setNewValue(val)}
                  valueLabelDisplay="auto"
                />
              </Box>
            </Grid>

            <Grid item xs={12} md={4} sx={{ display: 'flex', justifyContent: { md: 'flex-end' } }}>
              <Button
                variant="contained"
                size="large"
                disabled={loading || !profileId || !scenarioId}
                startIcon={<AutoAwesomeRoundedIcon />}
                onClick={() => runComparison({ benchmark: false })}
              >
                {loading ? 'Running...' : 'Compare Baseline vs Modified'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {result && (
        <>
          <Alert
            severity={result.diverged ? 'success' : 'info'}
            action={
              <Button
                size="small"
                variant="contained"
                startIcon={<DescriptionRoundedIcon />}
                onClick={() =>
                  runComparison({
                    benchmark: result.originalProfile.id === 991,
                    saveToHistory: true,
                    saveReport: true,
                  })
                }
              >
                Save &amp; Export Report
              </Button>
            }
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              {result.diverged
                ? 'DIVERGENT DECISIONS — Butterfly Effect Confirmed!'
                : 'IDENTICAL DECISION — Behavioral shift did not flip the top action'}
            </Typography>
            <Typography variant="body2">
              Scenario: {result.scenario.name} · Changed Variable: {result.changedFactor}
            </Typography>
          </Alert>

          {/* Side-by-Side State Cards */}
          <Grid container spacing={2.5}>
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%', borderColor: 'rgba(52,120,246,0.4)' }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Typography variant="h6">Original State [Baseline A]</Typography>
                    <Chip label="Baseline" color="primary" size="small" />
                  </Box>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                    <Chip size="small" label={`Fear: ${result.originalProfile.fear}`} />
                    <Chip size="small" label={`Trust: ${result.originalProfile.trust}`} />
                    <Chip size="small" label={`Stress: ${result.originalProfile.stress}`} />
                    <Chip size="small" label={`Energy: ${result.originalProfile.energy}`} />
                    <Chip size="small" label={`Curiosity: ${result.originalProfile.curiosity}`} />
                    <Chip size="small" label={`Exp: ${result.originalProfile.experience}`} />
                  </Stack>
                  <Box sx={{ p: 2, borderRadius: 2, backgroundColor: 'rgba(52,120,246,0.12)' }}>
                    <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>
                      Decision A
                    </Typography>
                    <Typography variant="h6" sx={{ color: '#8BB4FF' }}>
                      {result.baseline.predictedAction}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1, color: ECHO_COLORS.textSecondary }}>
                      {result.baseline.explanation}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%', borderColor: result.diverged ? 'rgba(22,184,148,0.5)' : 'rgba(245,166,35,0.4)' }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Typography variant="h6">Modified State [Altered B]</Typography>
                    <Chip label={`Changed: ${result.changedFactor}`} color={result.diverged ? 'success' : 'warning'} size="small" />
                  </Box>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                    <Chip size="small" label={`Fear: ${result.modifiedProfile.fear}`} />
                    <Chip size="small" label={`Trust: ${result.modifiedProfile.trust}`} />
                    <Chip size="small" label={`Stress: ${result.modifiedProfile.stress}`} />
                    <Chip size="small" label={`Energy: ${result.modifiedProfile.energy}`} />
                    <Chip size="small" label={`Curiosity: ${result.modifiedProfile.curiosity}`} />
                    <Chip size="small" label={`Exp: ${result.modifiedProfile.experience}`} />
                  </Stack>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      backgroundColor: result.diverged ? 'rgba(22,184,148,0.14)' : 'rgba(245,166,35,0.12)',
                    }}
                  >
                    <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>
                      Decision B
                    </Typography>
                    <Typography variant="h6" sx={{ color: result.diverged ? ECHO_COLORS.success : ECHO_COLORS.warning }}>
                      {result.altered.predictedAction}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1, color: ECHO_COLORS.textSecondary }}>
                      {result.altered.explanation}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Chart & Delta Table */}
          <Grid container spacing={2.5}>
            <Grid item xs={12} lg={6}>
              <Card>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography variant="h6" gutterBottom>
                    Score Shift Visualization
                  </Typography>
                  <Box sx={{ height: 270 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={result.scoreComparison} margin={{ top: 10, right: 20, left: 15, bottom: 36 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(155,170,192,0.14)" />
                        <XAxis dataKey="action" tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 10 }} interval={0} angle={-10} textAnchor="end" />
                        <YAxis domain={[0, 100]} tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 11 }} />
                        <Tooltip contentStyle={{ backgroundColor: ECHO_COLORS.elevated, borderColor: ECHO_COLORS.border }} />
                        <Legend verticalAlign="top" height={32} />
                        <Bar dataKey="scoreA" name="Baseline [A]" fill={ECHO_COLORS.primary} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="scoreB" name="Modified [B]" fill={ECHO_COLORS.violet} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} lg={6}>
              <Card>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography variant="h6" gutterBottom>
                    Action Score Delta Breakdown
                  </Typography>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Action</TableCell>
                        <TableCell align="right">Baseline [A]</TableCell>
                        <TableCell align="right">Modified [B]</TableCell>
                        <TableCell align="right">Delta</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {result.scoreComparison.map((row) => (
                        <TableRow key={row.action}>
                          <TableCell sx={{ fontWeight: 500 }}>{row.action}</TableCell>
                          <TableCell align="right">{row.scoreA}</TableCell>
                          <TableCell align="right">{row.scoreB}</TableCell>
                          <TableCell
                            align="right"
                            sx={{
                              fontWeight: 700,
                              color: row.shift > 0 ? ECHO_COLORS.success : row.shift < 0 ? ECHO_COLORS.danger : ECHO_COLORS.textSecondary,
                            }}
                          >
                            {row.shift >= 0 ? `+${row.shift}` : row.shift}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Stack>
  );
}
