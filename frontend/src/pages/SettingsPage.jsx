import React, { useState, useEffect } from 'react';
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
  Stack,
  Typography,
} from '@mui/material';
import DeleteForeverRoundedIcon from '@mui/icons-material/DeleteForeverRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import { ECHO_COLORS } from '../theme/theme';
import { echoApi } from '../api/client';

export default function SettingsPage({ onRefresh, onNotify }) {
  const [settings, setSettings] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    echoApi.getSettings().then(setSettings).catch(() => {});
  }, []);

  const handleConfirm = async () => {
    try {
      if (confirmAction === 'clearHistory') {
        await echoApi.clearHistory();
        onNotify('Simulation history cleared.', 'info');
      } else if (confirmAction === 'resetProfiles') {
        await echoApi.resetProfiles();
        onNotify('Profiles reset to default archetypes.', 'success');
      }
      setConfirmAction(null);
      await onRefresh();
    } catch (err) {
      onNotify(err.message, 'error');
    }
  };

  return (
    <Stack spacing={3}>
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" gutterBottom>
                About ECHO 2.0
              </Typography>
              <Stack spacing={1.25}>
                <Typography variant="body2">
                  <strong>Product:</strong> {settings?.appName || 'ECHO - Human Behavior & Decision Simulation System'}
                </Typography>
                <Typography variant="body2">
                  <strong>Version:</strong> {settings?.version || '2.0'}
                </Typography>
                <Typography variant="body2">
                  <strong>Technology Stack:</strong> {settings?.stack || 'React + Material UI + Recharts | C++17 Crow REST API'}
                </Typography>
                <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary }}>
                  ECHO is an educational rule-based simulation system. Every score, prediction, and explanation is computed by the C++17 decision engine (`src/decision.cpp`).
                </Typography>
                <Box sx={{ pt: 1 }}>
                  <Chip label="Umer Suleman (Leader)" sx={{ mr: 1, mb: 1 }} />
                  <Chip label="Uzair Ali Pirzada" sx={{ mr: 1, mb: 1 }} />
                  <Chip label="Abdullah Khan" sx={{ mb: 1 }} />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" gutterBottom>
                Local Storage &amp; Data Management
              </Typography>
              <Stack spacing={1} sx={{ mb: 2.5 }}>
                <Typography variant="body2"><strong>Profiles File:</strong> <code>{settings?.profilesPath || 'data/profiles.txt'}</code></Typography>
                <Typography variant="body2"><strong>History File:</strong> <code>{settings?.historyPath || 'data/history.txt'}</code></Typography>
                <Typography variant="body2"><strong>Reports Folder:</strong> <code>{settings?.reportsDir || 'data/reports/'}</code></Typography>
              </Stack>

              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                <Button
                  variant="outlined"
                  color="warning"
                  startIcon={<RestartAltRoundedIcon />}
                  onClick={() => setConfirmAction('resetProfiles')}
                >
                  Reset Default Profiles
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<DeleteForeverRoundedIcon />}
                  onClick={() => setConfirmAction('clearHistory')}
                >
                  Clear Simulation History
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Dialog open={Boolean(confirmAction)} onClose={() => setConfirmAction(null)}>
        <DialogTitle>Confirm Action</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            {confirmAction === 'clearHistory'
              ? 'Are you sure you want to permanently clear all saved simulation history records?'
              : 'Are you sure you want to reset all profiles back to the 4 default archetypes?'}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmAction(null)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={handleConfirm}>Confirm</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
