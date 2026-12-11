import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

export default function LoadingState({ label = 'Loading ECHO data…' }) {
  return (
    <Box role="status" sx={{ minHeight: 220, display: 'grid', placeContent: 'center', gap: 1.5, textAlign: 'center' }}>
      <CircularProgress size={30} sx={{ mx: 'auto' }} />
      <Typography color="text.secondary">{label}</Typography>
    </Box>
  );
}
