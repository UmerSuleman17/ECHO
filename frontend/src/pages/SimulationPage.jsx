import React, { useState, useEffect } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import HumanAvatar from '../components/HumanAvatar';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { ECHO_COLORS } from '../theme/theme';
import { echoApi } from '../api/client';

export default function SimulationPage({
  profiles,
  scenarios,
  initialProfileId,
  initialScenarioId,
  onRefresh,
  onNavigate,
  onNotify,
}) {
  const [profileId, setProfileId] = useState(initialProfileId || '');
  const [scenarioId, setScenarioId] = useState(initialScenarioId || '');
  const [enableVariation, setEnableVariation] = useState(false);
  const [applyStateShift, setApplyStateShift] = useState(false);
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState(null);

  useEffect(() => {
    if (initialProfileId) setProfileId(initialProfileId);
    else if (!profileId && profiles.length > 0) setProfileId(profiles[0].id);
  }, [initialProfileId, profiles]);

  useEffect(() => {
    if (initialScenarioId) setScenarioId(initialScenarioId);
    else if (!scenarioId && scenarios.length > 0) setScenarioId(scenarios[0].id);
  }, [initialScenarioId, scenarios]);

  const selectedProfile = profiles.find((p) => p.id === Number(profileId));
  const selectedScenario = scenarios.find((s) => s.id === Number(scenarioId));

  const runSim = async (saveToHistory = false, saveReport = false) => {
    if (!selectedProfile || !selectedScenario) {
      onNotify('Select both a human profile and a scenario.', 'warning');
      return;
    }
    setRunning(true);
    try {
      const data = await echoApi.runSimulation({
        profileId: selectedProfile.id,
        scenarioId: selectedScenario.id,
        enableVariation,
        saveToHistory,
        applyStateShift,
        saveReport,
      });
      setOutput(data);
      if (saveToHistory || applyStateShift || saveReport) {
        await onRefresh();
      }
      if (saveReport && data.reportFilename) {
        onNotify(`Simulation report saved as ${data.reportFilename}`, 'success');
      } else if (saveToHistory) {
        onNotify('Simulation saved to history.', 'success');
      }
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setRunning(false);
    }
  };

  const result = output?.result;
  const predictedAction = result?.actions?.find((a) => a.isPredicted);

  return (
    <Stack spacing={3}>
      {/* Configuration Workflow */}
      <Card>
        <CardContent sx={{ p: 2.5 }}>
          <Typography variant="h6" gutterBottom>
            Guided Simulation Setup
          </Typography>
          <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Step 1: Select Human Profile</InputLabel>
                <Select
                  value={profileId}
                  label="Step 1: Select Human Profile"
                  onChange={(e) => setProfileId(e.target.value)}
                >
                  {profiles.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      #{p.id} — {p.name} (Fear {p.fear}, Stress {p.stress}, Exp {p.experience >= 0 ? `+${p.experience}` : p.experience})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Step 2: Select Predefined Scenario</InputLabel>
                <Select
                  value={scenarioId}
                  label="Step 2: Select Predefined Scenario"
                  onChange={(e) => setScenarioId(e.target.value)}
                >
                  {scenarios.map((s) => (
                    <MenuItem key={s.id} value={s.id}>
                      #{s.id} — {s.name} (Danger {s.danger}%, TimePress {s.timePressure}%)
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {/* Review Selected Profile & Scenario */}
          {selectedProfile && selectedScenario && (
            <Grid container spacing={2} sx={{ mt: 1.5 }}>
              <Grid item xs={12} md={6}>
                <Box sx={{ p: 2, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.03)', border: `1px solid ${ECHO_COLORS.border}` }}>
                  <Typography variant="subtitle2" sx={{ color: ECHO_COLORS.textSecondary, mb: 1 }}>
                    Profile Behavioral Summary
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Chip size="small" label={`Fear: ${selectedProfile.fear}`} />
                    <Chip size="small" label={`Trust: ${selectedProfile.trust}`} />
                    <Chip size="small" label={`Stress: ${selectedProfile.stress}`} />
                    <Chip size="small" label={`Energy: ${selectedProfile.energy}`} />
                    <Chip size="small" label={`Curiosity: ${selectedProfile.curiosity}`} />
                    <Chip size="small" label={`Exp: ${selectedProfile.experience >= 0 ? `+${selectedProfile.experience}` : selectedProfile.experience}`} color="primary" variant="outlined" />
                  </Stack>
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ p: 2, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.03)', border: `1px solid ${ECHO_COLORS.border}` }}>
                  <Typography variant="subtitle2" sx={{ color: ECHO_COLORS.textSecondary, mb: 1 }}>
                    Step 3: Scenario Environmental Conditions
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Chip size="small" color="error" variant="outlined" label={`Danger: ${selectedScenario.danger}%`} />
                    <Chip size="small" color="warning" variant="outlined" label={`Time Pressure: ${selectedScenario.timePressure}%`} />
                    <Chip size="small" variant="outlined" label={`Ambiguity: ${selectedScenario.ambiguity}%`} />
                    <Chip size="small" color="primary" variant="outlined" label={`Social: ${selectedScenario.socialPressure}%`} />
                  </Stack>
                </Box>
              </Grid>
            </Grid>
          )}

          {/* Options & Run */}
          <Box sx={{ mt: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <FormControlLabel
                control={<Switch checked={enableVariation} onChange={(e) => setEnableVariation(e.target.checked)} />}
                label="Controlled Random Noise (±15)"
              />
              <FormControlLabel
                control={<Switch checked={applyStateShift} onChange={(e) => setApplyStateShift(e.target.checked)} />}
                label="Apply Post-Decision State Update"
              />
            </Stack>

            <Button
              variant="contained"
              size="large"
              disabled={running || !selectedProfile || !selectedScenario}
              startIcon={<PlayArrowRoundedIcon />}
              onClick={() => runSim(false, false)}
            >
              {running ? 'Evaluating...' : 'Run C++ Simulation'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Results View */}
      {result && (
        <>
          {/* Decision Flow Visualization */}
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
                Decision Flow Pipeline (C++17 Engine Execution)
              </Typography>
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={1.5}
                alignItems={{ md: 'center' }}
                justifyContent="space-between"
              >
                <Box sx={{ flex: 1, p: 1.5, borderRadius: 2.5, backgroundColor: 'rgba(34,211,238,0.08)', border: `1px solid rgba(34,211,238,0.25)`, display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <HumanAvatar profile={output?.profileBefore || selectedProfile} size={44} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>1. Profile Attributes</Typography>
                    <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>{result.profileName}</Typography>
                    <Typography variant="caption" sx={{ color: ECHO_COLORS.primary }}>
                      Top: {result.topFactor1Name} &amp; {result.topFactor2Name}
                    </Typography>
                  </Box>
                </Box>

                <ArrowForwardRoundedIcon sx={{ color: ECHO_COLORS.textSecondary, display: { xs: 'none', md: 'block' } }} />

                <Box sx={{ flex: 1, p: 1.5, borderRadius: 2.5, backgroundColor: 'rgba(139,92,246,0.08)', border: `1px solid rgba(139,92,246,0.25)` }}>
                  <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>2. Scenario Conditions</Typography>
                  <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>{result.scenarioName}</Typography>
                  <Typography variant="caption" sx={{ color: '#C4B5FD' }}>
                    Danger {output?.scenario?.danger}% · Time {output?.scenario?.timePressure}%
                  </Typography>
                </Box>

                <ArrowForwardRoundedIcon sx={{ color: ECHO_COLORS.textSecondary, display: { xs: 'none', md: 'block' } }} />

                <Box sx={{ flex: 1, p: 1.5, borderRadius: 2.5, backgroundColor: 'rgba(255,255,255,0.03)', border: `1px solid ${ECHO_COLORS.border}` }}>
                  <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>3. Action Scores</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {result.actions.length} Actions Evaluated
                  </Typography>
                  <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>
                    Peak Score: {predictedAction?.score ?? 0}/100
                  </Typography>
                </Box>

                <ArrowForwardRoundedIcon sx={{ color: ECHO_COLORS.textSecondary, display: { xs: 'none', md: 'block' } }} />

                <Box sx={{ flex: 1, p: 1.5, borderRadius: 2.5, backgroundColor: 'rgba(16,185,129,0.12)', border: `1px solid rgba(16,185,129,0.4)` }}>
                  <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>4. Final Decision</Typography>
                  <Typography variant="body2" noWrap sx={{ fontWeight: 700, color: ECHO_COLORS.success }}>
                    {result.predictedAction}
                  </Typography>
                  <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>
                    Exp Bias: {predictedAction ? (predictedAction.experienceBias >= 0 ? `+${predictedAction.experienceBias}` : predictedAction.experienceBias) : 0}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>

          <Alert
            severity="info"
            icon={<AutoAwesomeRoundedIcon />}
            sx={{ backgroundColor: 'rgba(34,211,238,0.10)', border: `1px solid rgba(34,211,238,0.35)` }}
            action={
              <Stack direction="row" spacing={1}>
                <Button size="small" variant="outlined" startIcon={<SaveRoundedIcon />} onClick={() => runSim(true, false)}>
                  Save History
                </Button>
                <Button size="small" variant="contained" startIcon={<DescriptionRoundedIcon />} onClick={() => runSim(true, true)}>
                  Save .TXT Report
                </Button>
              </Stack>
            }
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Predicted Decision: {result.predictedAction}
            </Typography>
            <Typography variant="body2">{result.explanation}</Typography>
          </Alert>

          <Grid container spacing={2.5}>
            <Grid item xs={12} lg={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography variant="h6" gutterBottom>
                    Action Score Comparison (0–100)
                  </Typography>
                  <Box sx={{ height: 270, mt: 1 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={result.actions} layout="vertical" margin={{ left: 20, right: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(155,170,192,0.14)" />
                        <XAxis type="number" domain={[0, 100]} tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 11 }} />
                        <YAxis type="category" dataKey="name" width={160} tick={{ fill: ECHO_COLORS.textPrimary, fontSize: 11 }} />
                        <Tooltip contentStyle={{ backgroundColor: ECHO_COLORS.elevated, borderColor: ECHO_COLORS.border }} />
                        <Bar dataKey="score" name="Score" radius={[0, 6, 6, 0]}>
                          {result.actions.map((entry) => (
                            <Cell
                              key={entry.index}
                              fill={entry.isPredicted ? ECHO_COLORS.success : ECHO_COLORS.primary}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} lg={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography variant="h6" gutterBottom>
                    Factor &amp; Experience Breakdown
                  </Typography>
                  {predictedAction && (
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Component</TableCell>
                          <TableCell align="right">Raw Contribution</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow>
                          <TableCell>Fear Contribution</TableCell>
                          <TableCell align="right">{predictedAction.factorContributions.fear}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Trust Contribution</TableCell>
                          <TableCell align="right">{predictedAction.factorContributions.trust}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Stress Contribution</TableCell>
                          <TableCell align="right">{predictedAction.factorContributions.stress}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Energy Contribution</TableCell>
                          <TableCell align="right">{predictedAction.factorContributions.energy}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Curiosity Contribution</TableCell>
                          <TableCell align="right">{predictedAction.factorContributions.curiosity}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 600 }}>Experience Bias (Weight {predictedAction.experienceWeight})</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, color: ECHO_COLORS.primary }}>
                            {predictedAction.experienceBias >= 0 ? `+${predictedAction.experienceBias}` : predictedAction.experienceBias}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Env Modifiers (Danger / Time / Ambig / Social)</TableCell>
                          <TableCell align="right">
                            {predictedAction.envContributions.danger} / {predictedAction.envContributions.timePressure} /{' '}
                            {predictedAction.envContributions.ambiguity} / {predictedAction.envContributions.socialPressure}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Card>
            <CardContent sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary }}>
                Note: Results are generated by ECHO&apos;s deterministic C++17 rule-based scoring engine for educational simulation.
              </Typography>
              <Button variant="outlined" onClick={() => onNavigate('butterfly')}>
                Test in Butterfly Effect
              </Button>
            </CardContent>
          </Card>
        </>
      )}
    </Stack>
  );
}
