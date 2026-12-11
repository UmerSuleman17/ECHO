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
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { ECHO_COLORS } from '../theme/theme';
import { echoApi } from '../api/client';

export default function HistoryPage({ history, onRefresh, onNotify }) {
  const [search, setSearch] = useState('');
  const [profileFilter, setProfileFilter] = useState('All');
  const [scenarioFilter, setScenarioFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');
  const [detailItem, setDetailItem] = useState(null);

  const profileNames = useMemo(() => ['All', ...new Set(history.map((h) => h.profileName))], [history]);
  const scenarioNames = useMemo(() => ['All', ...new Set(history.map((h) => h.scenarioName))], [history]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = history.filter((item) => {
      const matchSearch =
        !q ||
        item.profileName.toLowerCase().includes(q) ||
        item.scenarioName.toLowerCase().includes(q) ||
        item.actionName.toLowerCase().includes(q);
      const matchProf = profileFilter === 'All' || item.profileName === profileFilter;
      const matchScen = scenarioFilter === 'All' || item.scenarioName === scenarioFilter;
      return matchSearch && matchProf && matchScen;
    });
    return sortOrder === 'newest' ? list : [...list].reverse();
  }, [history, search, profileFilter, scenarioFilter, sortOrder]);

  const deleteRecord = async (idx) => {
    try {
      await echoApi.deleteHistoryItem(idx);
      onNotify('History record deleted.', 'info');
      await onRefresh();
    } catch (err) {
      onNotify(err.message, 'error');
    }
  };

  const exportItem = async (item) => {
    try {
      const content =
        `ECHO - HISTORICAL SIMULATION RECORD\n` +
        `==================================================\n` +
        `Timestamp : ${item.timestamp}\n` +
        `Profile   : ${item.profileName} (#${item.profileId})\n` +
        `Scenario  : ${item.scenarioName} (#${item.scenarioId})\n` +
        `Decision  : ${item.actionName}\n\n` +
        `State Snapshot:\n` +
        `  Fear=${item.fearAtTime}, Trust=${item.trustAtTime}, Stress=${item.stressAtTime}, ` +
        `Energy=${item.energyAtTime}, Curiosity=${item.curiosityAtTime}, Exp=${item.experienceAtTime}\n`;
      const res = await echoApi.createReport({ type: 'custom', prefix: 'history', content });
      onNotify(`Exported as ${res.filename}`, 'success');
      await onRefresh();
    } catch (err) {
      onNotify(err.message, 'error');
    }
  };

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent sx={{ p: 2.5 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField
              size="small"
              placeholder="Search profile, scenario, or decision..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ flex: 1 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>Profile</InputLabel>
              <Select value={profileFilter} label="Profile" onChange={(e) => setProfileFilter(e.target.value)}>
                {profileNames.map((n) => (
                  <MenuItem key={n} value={n}>{n}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>Scenario</InputLabel>
              <Select value={scenarioFilter} label="Scenario" onChange={(e) => setScenarioFilter(e.target.value)}>
                {scenarioNames.map((n) => (
                  <MenuItem key={n} value={n}>{n}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Sort</InputLabel>
              <Select value={sortOrder} label="Sort" onChange={(e) => setSortOrder(e.target.value)}>
                <MenuItem value="newest">Newest First</MenuItem>
                <MenuItem value="oldest">Oldest First</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: 2.5 }}>
          <Typography variant="h6" gutterBottom>
            Saved Simulation Records ({filtered.length})
          </Typography>
          {filtered.length === 0 ? (
            <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary, py: 4, textAlign: 'center' }}>
              No saved simulation records match your criteria.
            </Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Sim ID</TableCell>
                  <TableCell>Profile Name</TableCell>
                  <TableCell>Scenario Name</TableCell>
                  <TableCell>Predicted Decision</TableCell>
                  <TableCell>Date &amp; Time</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((row) => (
                  <TableRow key={`${row.index}-${row.timestamp}`} hover>
                    <TableCell>#{row.index + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{row.profileName}</TableCell>
                    <TableCell>{row.scenarioName}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={row.actionName}
                        sx={{ backgroundColor: 'rgba(22,184,148,0.14)', color: ECHO_COLORS.success, fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell sx={{ color: ECHO_COLORS.textSecondary, fontSize: '0.82rem' }}>{row.timestamp}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="View Details">
                        <IconButton size="small" onClick={() => setDetailItem(row)}>
                          <VisibilityRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Export to .TXT Report">
                        <IconButton size="small" onClick={() => exportItem(row)}>
                          <DownloadRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Record">
                        <IconButton size="small" color="error" onClick={() => deleteRecord(row.index)}>
                          <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(detailItem)} onClose={() => setDetailItem(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Simulation #{detailItem ? detailItem.index + 1 : ''} Details</DialogTitle>
        {detailItem && (
          <DialogContent dividers>
            <Stack spacing={1.25}>
              <Typography variant="body2"><strong>Profile:</strong> {detailItem.profileName} (#{detailItem.profileId})</Typography>
              <Typography variant="body2"><strong>Scenario:</strong> {detailItem.scenarioName} (#{detailItem.scenarioId})</Typography>
              <Typography variant="body2"><strong>Predicted Decision:</strong> {detailItem.actionName}</Typography>
              <Typography variant="body2"><strong>Timestamp:</strong> {detailItem.timestamp}</Typography>
              <Box sx={{ pt: 1 }}>
                <Typography variant="caption" sx={{ color: ECHO_COLORS.textSecondary, display: 'block', mb: 1 }}>
                  Behavioral State at Time of Simulation
                </Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                  <Chip size="small" label={`Fear: ${detailItem.fearAtTime}`} />
                  <Chip size="small" label={`Trust: ${detailItem.trustAtTime}`} />
                  <Chip size="small" label={`Stress: ${detailItem.stressAtTime}`} />
                  <Chip size="small" label={`Energy: ${detailItem.energyAtTime}`} />
                  <Chip size="small" label={`Curiosity: ${detailItem.curiosityAtTime}`} />
                  <Chip size="small" label={`Exp: ${detailItem.experienceAtTime}`} />
                </Stack>
              </Box>
            </Stack>
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setDetailItem(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
