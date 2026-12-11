import React, { useState, useMemo } from 'react';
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
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  Slider,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip as RechartsTooltip,
} from 'recharts';
import { ECHO_COLORS } from '../theme/theme';
import { echoApi } from '../api/client';
import HumanAvatar from '../components/HumanAvatar';

const ARCHETYPE_PRESETS = {
  Cautious: {
    tagline: 'Threat-sensitive, careful decision-making',
    fear: 78, trust: 35, stress: 72, energy: 55, curiosity: 35, experience: -15,
  },
  Confident: {
    tagline: 'Assertive, energetic, and decisive',
    fear: 20, trust: 70, stress: 25, energy: 88, curiosity: 60, experience: 30,
  },
  Curious: {
    tagline: 'Exploratory and inquisitive under ambiguity',
    fear: 30, trust: 60, stress: 35, energy: 75, curiosity: 92, experience: 10,
  },
  Trusting: {
    tagline: 'Cooperative and socially reliant',
    fear: 25, trust: 90, stress: 30, energy: 65, curiosity: 65, experience: 15,
  },
  Analytical: {
    tagline: 'Evaluates information before acting',
    fear: 40, trust: 55, stress: 38, energy: 70, curiosity: 85, experience: 25,
  },
};

const EMPTY_FORM = {
  name: '',
  age: 26,
  archetype: 'Analytical',
  fear: 40,
  trust: 55,
  stress: 38,
  energy: 70,
  curiosity: 85,
  experience: 25,
};

function AttributeBar({ label, value, color }) {
  return (
    <Box sx={{ mb: 0.75 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.25 }}>
        <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>
          {label}
        </Typography>
        <Typography variant="caption" sx={{ fontWeight: 600, color: ECHO_COLORS.textPrimary }}>
          {value}
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={value}
        sx={{
          height: 6,
          borderRadius: 3,
          backgroundColor: 'rgba(255,255,255,0.07)',
          '& .MuiLinearProgress-bar': { backgroundColor: color, borderRadius: 3 },
        }}
      />
    </Box>
  );
}

export default function ProfilesPage({ profiles, history = [], onRefresh, onSelectForSim, onNotify }) {
  const [search, setSearch] = useState('');
  const [filterArch, setFilterArch] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [viewProfile, setViewProfile] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const lastDecisionMap = useMemo(() => {
    const map = {};
    // history is newest-first from /api/history
    for (const rec of history) {
      if (!map[rec.profileId]) {
        map[rec.profileId] = {
          action: rec.actionName,
          scenario: rec.scenarioName,
        };
      }
    }
    return map;
  }, [history]);

  const archetypes = useMemo(() => {
    const set = new Set(['All', ...Object.keys(ARCHETYPE_PRESETS)]);
    profiles.forEach((p) => {
      if (p.archetype) set.add(p.archetype);
    });
    return Array.from(set);
  }, [profiles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        String(p.id) === q ||
        `#${p.id}` === q;
      const matchesArch = filterArch === 'All' || p.archetype === filterArch;
      return matchesSearch && matchesArch;
    });
  }, [profiles, search, filterArch]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      age: p.age || 0,
      archetype: p.archetype || 'Custom',
      fear: p.fear,
      trust: p.trust,
      stress: p.stress,
      energy: p.energy,
      curiosity: p.curiosity,
      experience: p.experience,
    });
    setFormOpen(true);
  };

  const applyPreset = (arch) => {
    const preset = ARCHETYPE_PRESETS[arch];
    if (preset) {
      const { fear, trust, stress, energy, curiosity, experience } = preset;
      setForm((prev) => ({ ...prev, archetype: arch, fear, trust, stress, energy, curiosity, experience }));
    } else {
      setForm((prev) => ({ ...prev, archetype: arch }));
    }
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      onNotify('Profile name cannot be empty.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        age: Number(form.age) || 0,
        archetype: form.archetype || 'Custom',
        fear: Number(form.fear),
        trust: Number(form.trust),
        stress: Number(form.stress),
        energy: Number(form.energy),
        curiosity: Number(form.curiosity),
        experience: Number(form.experience),
      };
      if (editingId) {
        await echoApi.updateProfile(editingId, payload);
        onNotify(`Profile #${editingId} updated.`, 'success');
      } else {
        await echoApi.createProfile(payload);
        onNotify(`Profile "${payload.name}" created.`, 'success');
      }
      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await echoApi.deleteProfile(deleteTarget.id);
      onNotify(`Profile #${deleteTarget.id} deactivated (history preserved).`, 'info');
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      onNotify(err.message, 'error');
    }
  };

  const handleReset = async () => {
    try {
      await echoApi.resetProfiles();
      onNotify('Reset to 4 default archetype profiles.', 'success');
      setResetOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify(err.message, 'error');
    }
  };

  const viewRadarData = viewProfile
    ? [
        { trait: 'Fear', value: viewProfile.fear },
        { trait: 'Trust', value: viewProfile.trust },
        { trait: 'Stress', value: viewProfile.stress },
        { trait: 'Energy', value: viewProfile.energy },
        { trait: 'Curiosity', value: viewProfile.curiosity },
      ]
    : [];

  return (
    <Stack spacing={3}>
      {/* Toolbar */}
      <Card>
        <CardContent sx={{ p: 2.5 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ md: 'center' }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ flex: 1 }}>
              <TextField
                size="small"
                placeholder="Search by name or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ minWidth: 250 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel>Personality Archetype</InputLabel>
                <Select value={filterArch} label="Personality Archetype" onChange={(e) => setFilterArch(e.target.value)}>
                  {archetypes.map((a) => (
                    <MenuItem key={a} value={a}>{a}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
            <Stack direction="row" spacing={1.5}>
              <Button variant="outlined" color="secondary" startIcon={<RestartAltRoundedIcon />} onClick={() => setResetOpen(true)}>
                Reset Defaults
              </Button>
              <Button variant="contained" startIcon={<PersonAddRoundedIcon />} onClick={openCreate}>
                Create Profile
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Virtual Human Identity Cards */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h6" gutterBottom>No matching profiles found</Typography>
            <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary, mb: 2 }}>
              Try clearing your search filter or create a new virtual human profile.
            </Typography>
            <Button variant="contained" startIcon={<PersonAddRoundedIcon />} onClick={openCreate}>
              Create Virtual Profile
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2.5}>
          {filtered.map((p) => {
            const last = lastDecisionMap[p.id];
            return (
              <Grid item xs={12} md={6} lg={4} key={p.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    '&:hover': {
                      borderColor: 'rgba(34, 211, 238, 0.45)',
                      boxShadow: '0 0 18px rgba(34, 211, 238, 0.08)',
                    },
                  }}
                >
                  <CardContent sx={{ p: 2.5, flex: 1 }}>
                    <Box sx={{ display: 'flex', gap: 1.75, alignItems: 'center', mb: 1.75 }}>
                      <HumanAvatar profile={p} size={60} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                          <Typography variant="h6" noWrap sx={{ fontSize: '1.02rem', fontWeight: 700 }}>
                            {p.name}
                          </Typography>
                          <Chip
                            size="small"
                            label={`The ${p.archetype || 'Custom'}`}
                            sx={{
                              backgroundColor: 'rgba(139, 92, 246, 0.16)',
                              color: '#C4B5FD',
                              border: '1px solid rgba(139, 92, 246, 0.3)',
                              fontWeight: 600,
                              fontSize: '0.72rem',
                            }}
                          />
                        </Box>
                        <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary, display: 'block', mt: 0.25 }}>
                          ID #{p.id}{p.age > 0 ? ` · Age ${p.age}` : ''} · {p.decisionsMade} {p.decisionsMade === 1 ? 'simulation' : 'simulations'}
                        </Typography>
                      </Box>
                    </Box>

                    <AttributeBar label="Fear" value={p.fear} color={ECHO_COLORS.danger} />
                    <AttributeBar label="Trust" value={p.trust} color={ECHO_COLORS.success} />
                    <AttributeBar label="Stress" value={p.stress} color={ECHO_COLORS.warning} />
                    <AttributeBar label="Energy" value={p.energy} color={ECHO_COLORS.primary} />
                    <AttributeBar label="Curiosity" value={p.curiosity} color={ECHO_COLORS.violet} />

                    <Box sx={{ mt: 1.5, pt: 1.25, borderTop: `1px solid ${ECHO_COLORS.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary }}>
                        Experience Level
                      </Typography>
                      <Chip
                        size="small"
                        label={p.experience >= 0 ? `+${p.experience}` : `${p.experience}`}
                        color={p.experience >= 0 ? 'success' : 'error'}
                        variant="outlined"
                      />
                    </Box>

                    <Box sx={{ mt: 1, p: 1.1, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.03)', border: `1px solid ${ECHO_COLORS.border}` }}>
                      <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary, display: 'block' }}>
                        Last Predicted Decision
                      </Typography>
                      <Typography variant="body2" noWrap sx={{ fontWeight: 600, color: last ? ECHO_COLORS.primary : ECHO_COLORS.textSecondary }}>
                        {last ? `${last.action} (${last.scenario})` : 'No simulations recorded yet'}
                      </Typography>
                    </Box>
                  </CardContent>

                  <Box sx={{ px: 2.5, pb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Button size="small" variant="contained" startIcon={<PlayArrowRoundedIcon />} onClick={() => onSelectForSim(p.id)}>
                      Simulate
                    </Button>
                    <Box>
                      <Tooltip title="View Identity & Radar">
                        <IconButton size="small" onClick={() => setViewProfile(p)}>
                          <VisibilityRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit Profile">
                        <IconButton size="small" onClick={() => openEdit(p)}>
                          <EditRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Deactivate Profile">
                        <IconButton size="small" color="error" onClick={() => setDeleteTarget(p)}>
                          <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Create / Edit Dialog with Live Character Expression Preview */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? `Edit Profile #${editingId}` : 'Create Virtual Human Profile'}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.25} sx={{ mt: 0.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1.5, borderRadius: 2.5, backgroundColor: 'rgba(255,255,255,0.03)', border: `1px solid ${ECHO_COLORS.border}` }}>
              <HumanAvatar profile={form} size={64} showBadge />
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {form.name.trim() || 'Virtual Individual'}
                </Typography>
                <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary, display: 'block' }}>
                  Visual Preset: The {form.archetype} — {ARCHETYPE_PRESETS[form.archetype]?.tagline || 'Custom attributes'}
                </Typography>
              </Box>
            </Box>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  required
                  label="Profile Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  inputProps={{ maxLength: 49 }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="number"
                  label="Age (Optional)"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  inputProps={{ min: 0, max: 120 }}
                />
              </Grid>
            </Grid>

            <Box>
              <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary, display: 'block', mb: 1 }}>
                Personality Archetype Presets (educational presets, fully customizable)
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {Object.keys(ARCHETYPE_PRESETS).map((arch) => (
                  <Chip
                    key={arch}
                    label={`The ${arch}`}
                    clickable
                    color={form.archetype === arch ? 'secondary' : 'default'}
                    variant={form.archetype === arch ? 'filled' : 'outlined'}
                    onClick={() => applyPreset(arch)}
                  />
                ))}
              </Stack>
            </Box>

            {[
              { key: 'fear', label: 'Fear Level (0–100)', tip: 'Tendency to react to perceived threats', min: 0, max: 100 },
              { key: 'trust', label: 'Trust Level (0–100)', tip: 'Willingness to rely on others', min: 0, max: 100 },
              { key: 'stress', label: 'Stress Level (0–100)', tip: 'Current pressure or tension level', min: 0, max: 100 },
              { key: 'energy', label: 'Energy Level (0–100)', tip: 'Available physical and mental energy', min: 0, max: 100 },
              { key: 'curiosity', label: 'Curiosity Level (0–100)', tip: 'Tendency to explore unfamiliar situations', min: 0, max: 100 },
              { key: 'experience', label: 'Previous Experience (-50 to +50)', tip: 'Negative = traumatic/averse; Positive = resilient/trained', min: -50, max: 50 },
            ].map((item) => (
              <Box key={item.key}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Tooltip title={item.tip} arrow>
                    <Typography variant="body2" sx={{ fontWeight: 500, cursor: 'help' }}>
                      {item.label}
                    </Typography>
                  </Tooltip>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: ECHO_COLORS.primary }}>
                    {form[item.key]}
                  </Typography>
                </Box>
                <Slider
                  value={form[item.key]}
                  min={item.min}
                  max={item.max}
                  onChange={(_, val) => setForm({ ...form, [item.key]: val })}
                  valueLabelDisplay="auto"
                />
              </Box>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setFormOpen(false)}>Cancel</Button>
          <Button variant="contained" disabled={saving} onClick={handleSave}>
            {editingId ? 'Save Changes' : 'Create Profile'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Identity & 5-Axis Behavioral Radar Dialog */}
      <Dialog open={Boolean(viewProfile)} onClose={() => setViewProfile(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Virtual Human Identity &amp; Behavioral Radar</DialogTitle>
        {viewProfile && (
          <DialogContent dividers>
            <Stack spacing={2}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <HumanAvatar profile={viewProfile} size={68} showBadge />
                <Box>
                  <Typography variant="h6">{viewProfile.name}</Typography>
                  <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary }}>
                    ID #{viewProfile.id} · Archetype: The {viewProfile.archetype} · Created: {viewProfile.createdAt}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    Previous Experience:{' '}
                    <strong style={{ color: viewProfile.experience >= 0 ? ECHO_COLORS.success : ECHO_COLORS.danger }}>
                      {viewProfile.experience >= 0 ? `+${viewProfile.experience}` : viewProfile.experience}
                    </strong>{' '}
                    · Simulations: <strong>{viewProfile.decisionsMade}</strong>
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ height: 270 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={viewRadarData}>
                    <PolarGrid stroke="rgba(148,163,184,0.22)" />
                    <PolarAngleAxis dataKey="trait" tick={{ fill: ECHO_COLORS.textPrimary, fontSize: 12 }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 10 }} />
                    <Radar
                      name={viewProfile.name}
                      dataKey="value"
                      stroke={ECHO_COLORS.primary}
                      fill={ECHO_COLORS.violet}
                      fillOpacity={0.32}
                    />
                    <RechartsTooltip contentStyle={{ backgroundColor: ECHO_COLORS.elevated, borderColor: ECHO_COLORS.border }} />
                  </RadarChart>
                </ResponsiveContainer>
              </Box>
            </Stack>
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setViewProfile(null)}>Close</Button>
          {viewProfile && (
            <Button
              variant="contained"
              startIcon={<PlayArrowRoundedIcon />}
              onClick={() => {
                const pid = viewProfile.id;
                setViewProfile(null);
                onSelectForSim(pid);
              }}
            >
              Simulate Profile
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>Confirm Profile Removal</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Are you sure you want to deactivate <strong>{deleteTarget?.name}</strong>? Historical simulation records will remain preserved.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={handleDelete}>Deactivate</Button>
        </DialogActions>
      </Dialog>

      {/* Reset Defaults Confirmation */}
      <Dialog open={resetOpen} onClose={() => setResetOpen(false)}>
        <DialogTitle>Reset Default Archetypes?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            This will reset active profiles to the 4 default ECHO archetypes (Alex Carter, Jordan Lee, Sam Taylor, Morgan Vance). Simulation history will not be deleted.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetOpen(false)}>Cancel</Button>
          <Button color="secondary" variant="contained" onClick={handleReset}>Reset Profiles</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
