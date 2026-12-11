import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  FormControl,
  Grid,
  InputLabel,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Select,
  Stack,
  Typography,
} from '@mui/material';
import CompareArrowsRoundedIcon from '@mui/icons-material/CompareArrowsRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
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

const PALETTE = ['#3478F6', '#16B894', '#F5A623', '#E45B68', '#A78BFA'];

export default function ComparePage({ profiles, scenarios, onRefresh, onNotify }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [scenarioId, setScenarioId] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedIds.length === 0 && profiles.length >= 2) {
      setSelectedIds([profiles[0].id, profiles[1].id]);
    }
  }, [profiles]);

  useEffect(() => {
    if (!scenarioId && scenarios.length > 0) {
      setScenarioId(scenarios[0].id);
    }
  }, [scenarios]);

  const runCompare = async (saveReport = false) => {
    if (selectedIds.length < 2) {
      onNotify('Please select at least 2 profiles to compare.', 'warning');
      return;
    }
    setLoading(true);
    try {
      const res = await echoApi.compareProfiles({
        profileIds: selectedIds,
        scenarioId: Number(scenarioId),
        saveToHistory: saveReport,
        saveReport,
      });
      setData(res);
      if (saveReport) {
        await onRefresh();
        if (res.reportFilename) {
          onNotify(`Comparison report saved as ${res.reportFilename}`, 'success');
        }
      }
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const radarData = data
    ? ['fear', 'trust', 'stress', 'energy', 'curiosity'].map((trait) => {
        const row = { trait: trait.charAt(0).toUpperCase() + trait.slice(1) };
        data.comparisons.forEach((c) => {
          row[c.profile.name] = c.profile[trait];
        });
        return row;
      })
    : [];

  const barData = data
    ? data.scenario.actions.map((act, idx) => {
        const row = { action: act.name };
        data.comparisons.forEach((c) => {
          row[c.profile.name] = c.result.actions[idx]?.score || 0;
        });
        return row;
      })
    : [];

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent sx={{ p: 2.5 }}>
          <Typography variant="h6" gutterBottom>
            Multi-Profile Behavioral Comparison
          </Typography>
          <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary, mb: 2 }}>
            Evaluate two or more virtual individuals under identical scenario conditions to observe how different traits yield different decisions.
          </Typography>

          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={5}>
              <FormControl fullWidth size="small">
                <InputLabel>Select Profiles (2+)</InputLabel>
                <Select
                  multiple
                  value={selectedIds}
                  onChange={(e) => setSelectedIds(e.target.value)}
                  input={<OutlinedInput label="Select Profiles (2+)" />}
                  renderValue={(selected) =>
                    selected
                      .map((id) => profiles.find((p) => p.id === id)?.name || `#${id}`)
                      .join(', ')
                  }
                >
                  {profiles.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      <Checkbox checked={selectedIds.indexOf(p.id) > -1} />
                      <ListItemText primary={`#${p.id} — ${p.name}`} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Identical Scenario</InputLabel>
                <Select value={scenarioId} label="Identical Scenario" onChange={(e) => setScenarioId(e.target.value)}>
                  {scenarios.map((s) => (
                    <MenuItem key={s.id} value={s.id}>
                      #{s.id} — {s.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3} sx={{ display: 'flex', gap: 1 }}>
              <Button
                fullWidth
                variant="contained"
                disabled={loading || selectedIds.length < 2}
                startIcon={<CompareArrowsRoundedIcon />}
                onClick={() => runCompare(false)}
              >
                Compare
              </Button>
              {data && (
                <Button
                  variant="outlined"
                  startIcon={<DescriptionRoundedIcon />}
                  onClick={() => runCompare(true)}
                >
                  Export
                </Button>
              )}
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {data && (
        <>
          {/* Side-by-side Decision Cards */}
          <Grid container spacing={2.5}>
            {data.comparisons.map((c, idx) => (
              <Grid item xs={12} md={6} lg={4} key={c.profile.id}>
                <Card sx={{ height: '100%', borderTop: `3px solid ${PALETTE[idx % PALETTE.length]}` }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Typography variant="h6" gutterBottom>
                      {c.profile.name}
                    </Typography>
                    <Chip
                      label={`Predicted: ${c.result.predictedAction}`}
                      sx={{
                        mb: 1.5,
                        backgroundColor: `${PALETTE[idx % PALETTE.length]}22`,
                        color: PALETTE[idx % PALETTE.length],
                        fontWeight: 700,
                      }}
                    />
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
                      <Chip size="small" label={`Fear ${c.profile.fear}`} />
                      <Chip size="small" label={`Trust ${c.profile.trust}`} />
                      <Chip size="small" label={`Stress ${c.profile.stress}`} />
                      <Chip size="small" label={`Energy ${c.profile.energy}`} />
                      <Chip size="small" label={`Curio ${c.profile.curiosity}`} />
                      <Chip size="small" label={`Exp ${c.profile.experience >= 0 ? `+${c.profile.experience}` : c.profile.experience}`} />
                    </Stack>
                    <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary }}>
                      {c.result.explanation}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Radar & Action Bar Charts */}
          <Grid container spacing={2.5}>
            <Grid item xs={12} lg={5}>
              <Card>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography variant="h6" gutterBottom>
                    Behavioral Attribute Radar
                  </Typography>
                  <Box sx={{ height: 310 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="rgba(155,170,192,0.22)" />
                        <PolarAngleAxis dataKey="trait" tick={{ fill: ECHO_COLORS.textPrimary, fontSize: 12 }} />
                        <PolarRadiusAxis domain={[0, 100]} tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 10 }} />
                        {data.comparisons.map((c, idx) => (
                          <Radar
                            key={c.profile.id}
                            name={c.profile.name}
                            dataKey={c.profile.name}
                            stroke={PALETTE[idx % PALETTE.length]}
                            fill={PALETTE[idx % PALETTE.length]}
                            fillOpacity={0.22}
                          />
                        ))}
                        <Legend />
                        <Tooltip contentStyle={{ backgroundColor: ECHO_COLORS.elevated, borderColor: ECHO_COLORS.border }} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} lg={7}>
              <Card>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography variant="h6" gutterBottom>
                    Action Score Comparison ({data.scenario.name})
                  </Typography>
                  <Box sx={{ height: 310 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(155,170,192,0.14)" />
                        <XAxis dataKey="action" tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 10 }} interval={0} angle={-10} textAnchor="end" />
                        <YAxis domain={[0, 100]} tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 11 }} />
                        <Tooltip contentStyle={{ backgroundColor: ECHO_COLORS.elevated, borderColor: ECHO_COLORS.border }} />
                        <Legend />
                        {data.comparisons.map((c, idx) => (
                          <Bar
                            key={c.profile.id}
                            dataKey={c.profile.name}
                            fill={PALETTE[idx % PALETTE.length]}
                            radius={[4, 4, 0, 0]}
                          />
                        ))}
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Stack>
  );
}
