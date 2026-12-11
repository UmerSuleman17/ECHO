import React from 'react';
import {
  Alert, Box, Card, CardContent, Chip, Grid, Stack, Table, TableBody,
  TableCell, TableHead, TableRow, Typography,
} from '@mui/material';
import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { ECHO_COLORS } from '../theme/theme.js';

const FACTORS = ['fear', 'trust', 'stress', 'energy', 'curiosity'];
const ENVIRONMENT = [
  ['danger', 'Danger'],
  ['timePressure', 'Time pressure'],
  ['ambiguity', 'Ambiguity'],
  ['socialPressure', 'Social pressure'],
];

export default function DecisionResult({ result, profile, scenario, title = 'Simulation result', compact = false }) {
  if (!result) return null;
  const actions = Array.isArray(result.actions) ? result.actions : [];
  const predicted = actions.find((action) => action.isPredicted) || actions[result.bestAction];

  if (compact) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Typography variant="overline" color="text.secondary">{title}</Typography>
          <Typography variant="h6" sx={{ mt: 0.5 }}>{result.predictedAction || 'No predicted action'}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1, minHeight: 48 }}>{result.explanation}</Typography>
          <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap" sx={{ mt: 1.5 }}>
            {actions.map((action) => <Chip key={action.index} size="small" label={`${action.name}: ${action.score}`} variant={action.isPredicted ? 'filled' : 'outlined'} color={action.isPredicted ? 'primary' : 'default'} />)}
          </Stack>
        {profile && <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap" sx={{ mt: 1.25 }}>
          {['fear', 'trust', 'stress', 'energy', 'curiosity', 'experience'].map((key) => (
            <Chip key={key} size="small" variant="outlined" label={`${key === 'experience' ? 'Exp' : key[0].toUpperCase() + key.slice(1)} ${key === 'experience' && profile[key] > 0 ? '+' : ''}${profile[key]}`} />
          ))}
        </Stack>}
        </CardContent>
      </Card>
    );
  }

  const conditionValues = scenario || {};
  const contributionValues = predicted?.factorContributions || {};
  const environmentValues = predicted?.envContributions || {};

  return (
    <Stack spacing={2}>
      <Card>
        <CardContent sx={{ p: { xs: 2, md: 2.75 } }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography variant="overline" color="text.secondary">{title}</Typography>
              <Typography variant="h4" sx={{ mt: 0.5 }}>{result.predictedAction || 'No predicted action'}</Typography>
              <Typography color="text.secondary" sx={{ mt: 0.75 }}>
                {profile?.name || result.profileName || 'Selected profile'} · {scenario?.name || result.scenarioName || 'Selected scenario'}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" justifyContent={{ md: 'flex-end' }}>
                {result.topFactor1Name && <Chip color="primary" label={`Top factor: ${result.topFactor1Name}`} />}
                {result.topFactor2Name && <Chip variant="outlined" label={`Also: ${result.topFactor2Name}`} />}
              </Stack>
            </Grid>
          </Grid>
          {result.explanation && <Alert severity="info" sx={{ mt: 2 }}>{result.explanation}</Alert>}
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        <Grid item xs={12} lg={7}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6">Action scores</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                Scores returned by the C++ decision engine.
              </Typography>
              {actions.length === 0 ? <Typography color="text.secondary">No action scores were returned.</Typography> : (
                <Box sx={{ height: Math.max(220, actions.length * 46) }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={actions} layout="vertical" margin={{ top: 4, right: 28, left: 4, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(155,170,192,0.14)" horizontal={false} />
                      <XAxis type="number" domain={[0, 100]} tick={{ fill: ECHO_COLORS.textSecondary, fontSize: 11 }} />
                      <YAxis type="category" dataKey="name" width={180} tick={{ fill: ECHO_COLORS.textPrimary, fontSize: 11 }} />
                      <Tooltip contentStyle={{ backgroundColor: ECHO_COLORS.elevated, borderColor: ECHO_COLORS.border, color: '#fff' }} />
                      <Bar dataKey="score" name="Engine score" fill={ECHO_COLORS.primary} radius={[0, 5, 5, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} lg={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6">Influences on the predicted action</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 1.5 }}>
                Returned contributions for “{predicted?.name || result.predictedAction}”.
              </Typography>
              <Table size="small">
                <TableHead><TableRow><TableCell>Factor</TableCell><TableCell align="right">Profile input</TableCell><TableCell align="right">Contribution</TableCell></TableRow></TableHead>
                <TableBody>
                  {FACTORS.map((factor) => (
                    <TableRow key={factor}>
                      <TableCell sx={{ textTransform: 'capitalize' }}>{factor}</TableCell>
                      <TableCell align="right">{profile?.[factor] ?? '—'}</TableCell>
                      <TableCell align="right">{contributionValues[factor] ?? '—'}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell>Experience bias</TableCell>
                    <TableCell align="right">{profile?.experience ?? '—'}</TableCell>
                    <TableCell align="right">{predicted?.experienceBias ?? '—'}</TableCell>
                  </TableRow>
                  {ENVIRONMENT.map(([key, label]) => (
                    <TableRow key={key}>
                      <TableCell>{label}</TableCell>
                      <TableCell align="right">{conditionValues[key] ?? '—'}{conditionValues[key] !== undefined ? '%' : ''}</TableCell>
                      <TableCell align="right">{environmentValues[key] ?? '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}
