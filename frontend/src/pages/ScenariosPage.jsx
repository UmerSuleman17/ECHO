import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  LinearProgress,
  Slider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import { ECHO_COLORS } from '../theme/theme';
import { echoApi } from '../api/client';

function EnvBar({ label, value, color }) {
  return (
    <Box sx={{ mb: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.25 }}>
        <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>
          {label}
        </Typography>
        <Typography variant="caption" sx={{ fontWeight: 700 }}>
          {value}%
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={value}
        sx={{
          height: 6,
          borderRadius: 3,
          backgroundColor: 'rgba(255,255,255,0.08)',
          '& .MuiLinearProgress-bar': { backgroundColor: color, borderRadius: 3 },
        }}
      />
    </Box>
  );
}

export default function ScenariosPage({ scenarios, onRefresh, onRunScenario, onNotify }) {
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [condForm, setCondForm] = useState({ danger: 50, timePressure: 50, ambiguity: 50, socialPressure: 50 });

  const openConditionEditor = (s) => {
    setEditing(s);
    setCondForm({
      danger: s.danger,
      timePressure: s.timePressure,
      ambiguity: s.ambiguity,
      socialPressure: s.socialPressure,
    });
  };

  const saveConditions = async () => {
    if (!editing) return;
    try {
      await echoApi.updateScenario(editing.id, condForm);
      onNotify(`Updated conditions for "${editing.name}".`, 'success');
      setEditing(null);
      await onRefresh();
    } catch (err) {
      onNotify(err.message, 'error');
    }
  };

  const resetAllScenarios = async () => {
    try {
      await echoApi.resetScenarios();
      onNotify('All scenarios reset to predefined defaults.', 'success');
      await onRefresh();
    } catch (err) {
      onNotify(err.message, 'error');
    }
  };

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h6">Predefined Scenario Library</Typography>
            <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary }}>
              Five real-world decision environments defined in the C++17 simulation engine
            </Typography>
          </Box>
          <Button variant="outlined" startIcon={<RestartAltRoundedIcon />} onClick={resetAllScenarios}>
            Reset Default Conditions
          </Button>
        </CardContent>
      </Card>

      <Grid container spacing={2.5}>
        {scenarios.map((s) => (
          <Grid item xs={12} md={6} lg={4} key={s.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ p: 2.5, flex: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                  <Chip
                    size="small"
                    label={s.category}
                    sx={{ backgroundColor: 'rgba(22,184,148,0.14)', color: ECHO_COLORS.success, fontWeight: 600 }}
                  />
                  <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>
                    ID #{s.id}
                  </Typography>
                </Box>

                <Typography variant="h6" sx={{ mt: 1, mb: 0.75 }}>
                  {s.name}
                </Typography>
                <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary, mb: 2, minHeight: 42 }}>
                  {s.description}
                </Typography>

                <EnvBar label="Danger Level" value={s.danger} color={ECHO_COLORS.danger} />
                <EnvBar label="Time Pressure" value={s.timePressure} color={ECHO_COLORS.warning} />
                <EnvBar label="Ambiguity" value={s.ambiguity} color="#A78BFA" />
                <EnvBar label="Social Pressure" value={s.socialPressure} color={ECHO_COLORS.primary} />
              </CardContent>

              <Box sx={{ px: 2.5, pb: 2.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Button size="small" variant="outlined" startIcon={<VisibilityRoundedIcon />} onClick={() => setSelected(s)}>
                  View Details
                </Button>
                <Button size="small" variant="outlined" startIcon={<TuneRoundedIcon />} onClick={() => openConditionEditor(s)}>
                  Tune
                </Button>
                <Button size="small" variant="contained" startIcon={<PlayArrowRoundedIcon />} onClick={() => onRunScenario(s.id)} sx={{ ml: 'auto' }}>
                  Run
                </Button>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Scenario Detail Modal */}
      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} maxWidth="md" fullWidth>
        <DialogTitle>{selected?.name} — Scenario &amp; Weight Matrix</DialogTitle>
        {selected && (
          <DialogContent dividers>
            <Stack spacing={2.5}>
              <Typography variant="body1">{selected.description}</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip label={`Category: ${selected.category}`} />
                <Chip label={`Danger: ${selected.danger}%`} color="error" variant="outlined" />
                <Chip label={`Time Pressure: ${selected.timePressure}%`} color="warning" variant="outlined" />
                <Chip label={`Ambiguity: ${selected.ambiguity}%`} variant="outlined" />
                <Chip label={`Social Pressure: ${selected.socialPressure}%`} color="primary" variant="outlined" />
              </Stack>

              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                  C++ Engine Decision Weight Matrix [Action × Behavioral Factor]
                </Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Action</TableCell>
                      <TableCell align="right">Fear</TableCell>
                      <TableCell align="right">Trust</TableCell>
                      <TableCell align="right">Stress</TableCell>
                      <TableCell align="right">Energy</TableCell>
                      <TableCell align="right">Curiosity</TableCell>
                      <TableCell align="right">Experience</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selected.actions.map((act) => (
                      <TableRow key={act.index}>
                        <TableCell sx={{ fontWeight: 600 }}>{act.name}</TableCell>
                        <TableCell align="right">{act.weights.fear}</TableCell>
                        <TableCell align="right">{act.weights.trust}</TableCell>
                        <TableCell align="right">{act.weights.stress}</TableCell>
                        <TableCell align="right">{act.weights.energy}</TableCell>
                        <TableCell align="right">{act.weights.curiosity}</TableCell>
                        <TableCell align="right">{act.weights.experience}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </Stack>
          </DialogContent>
        )}
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setSelected(null)}>Close</Button>
          <Button
            variant="contained"
            startIcon={<PlayArrowRoundedIcon />}
            onClick={() => {
              const id = selected.id;
              setSelected(null);
              onRunScenario(id);
            }}
          >
            Start Simulation
          </Button>
        </DialogActions>
      </Dialog>

      {/* Condition Editor */}
      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Tune Environmental Conditions</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary }}>
              Adjust session parameters for <strong>{editing?.name}</strong>:
            </Typography>
            {[
              { key: 'danger', label: 'Danger Level (%)' },
              { key: 'timePressure', label: 'Time Pressure (%)' },
              { key: 'ambiguity', label: 'Ambiguity (%)' },
              { key: 'socialPressure', label: 'Social Pressure (%)' },
            ].map((item) => (
              <Box key={item.key}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">{item.label}</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{condForm[item.key]}%</Typography>
                </Box>
                <Slider
                  value={condForm[item.key]}
                  min={0}
                  max={100}
                  onChange={(_, val) => setCondForm({ ...condForm, [item.key]: val })}
                />
              </Box>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditing(null)}>Cancel</Button>
          <Button variant="contained" onClick={saveConditions}>Apply</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
