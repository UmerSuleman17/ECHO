import React from 'react';
import { Box, Button, Typography } from '@mui/material';

export default function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <Box sx={{ py: 5, px: 2, textAlign: 'center' }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 650 }}>{title}</Typography>
      <Typography color="text.secondary" sx={{ mt: 0.75, maxWidth: 520, mx: 'auto' }}>
        {description}
      </Typography>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="outlined" sx={{ mt: 2 }}>{actionLabel}</Button>
      )}
    </Box>
  );
}
