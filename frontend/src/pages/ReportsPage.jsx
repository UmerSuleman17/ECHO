import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import NoteAddRoundedIcon from '@mui/icons-material/NoteAddRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import { ECHO_COLORS } from '../theme/theme';
import { echoApi } from '../api/client';

export default function ReportsPage({ onNotify }) {
  const [reports, setReports] = useState([]);
  const [selectedFile, setSelectedFile] = useState('');
  const [content, setContent] = useState('');

  const loadList = async () => {
    try {
      const data = await echoApi.getReports();
      const sorted = (data.reports || []).sort((a, b) => a.filename.localeCompare(b.filename));
      setReports(sorted);
      if (!selectedFile && sorted.length > 0) {
        openFile(sorted[0].filename);
      }
    } catch (err) {
      onNotify(err.message, 'error');
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  const openFile = async (filename) => {
    setSelectedFile(filename);
    try {
      const res = await echoApi.getReportContent(filename);
      setContent(res.content || '');
    } catch (err) {
      onNotify(err.message, 'error');
    }
  };

  const generateDossier = async () => {
    try {
      const res = await echoApi.createReport({ type: 'dossier' });
      onNotify(`Generated dossier report: ${res.filename}`, 'success');
      await loadList();
      if (res.filename) openFile(res.filename);
    } catch (err) {
      onNotify(err.message, 'error');
    }
  };

  const downloadTxt = () => {
    if (!selectedFile || !content) return;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedFile;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h6">Reports &amp; Export Center</Typography>
            <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary }}>
              Browse, preview, print, or download generated `.txt` simulation and dossier reports from `data/reports/`
            </Typography>
          </Box>
          <Button variant="contained" startIcon={<NoteAddRoundedIcon />} onClick={generateDossier}>
            Generate System Dossier (.TXT)
          </Button>
        </CardContent>
      </Card>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                Saved Report Files ({reports.length})
              </Typography>
              {reports.length === 0 ? (
                <Typography variant="body2" sx={{ color: ECHO_COLORS.textSecondary, py: 3 }}>
                  No saved reports found yet.
                </Typography>
              ) : (
                <List dense sx={{ maxHeight: 460, overflowY: 'auto' }}>
                  {reports.map((r) => (
                    <ListItemButton
                      key={r.filename}
                      selected={selectedFile === r.filename}
                      onClick={() => openFile(r.filename)}
                      sx={{ borderRadius: 1.5, mb: 0.5 }}
                    >
                      <DescriptionRoundedIcon fontSize="small" sx={{ mr: 1.25, color: ECHO_COLORS.primary }} />
                      <ListItemText
                        primary={r.filename}
                        secondary={`${r.size} bytes`}
                        primaryTypographyProps={{ fontWeight: selectedFile === r.filename ? 700 : 500, fontSize: '0.88rem' }}
                      />
                    </ListItemButton>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {selectedFile ? `Preview: ${selectedFile}` : 'Select a report to preview'}
                </Typography>
                {selectedFile && (
                  <Stack direction="row" spacing={1}>
                    <Button size="small" variant="outlined" startIcon={<PrintRoundedIcon />} onClick={() => window.print()}>
                      Print / PDF
                    </Button>
                    <Button size="small" variant="contained" startIcon={<DownloadRoundedIcon />} onClick={downloadTxt}>
                      Download .TXT
                    </Button>
                  </Stack>
                )}
              </Box>
              <Box
                component="pre"
                sx={{
                  p: 2,
                  borderRadius: 2,
                  backgroundColor: '#0B111E',
                  border: `1px solid ${ECHO_COLORS.border}`,
                  color: '#E2E8F0',
                  fontFamily: 'Consolas, "Courier New", monospace',
                  fontSize: '0.8rem',
                  overflowX: 'auto',
                  maxHeight: 440,
                  m: 0,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {content || 'No report selected.'}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}
