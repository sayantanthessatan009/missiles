import { ReactNode } from 'react';
import { Box } from '@mui/material';
import Header from './Header';
import Sidebar from './Sidebar';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Header />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: 3,
            bgcolor: 'transparent',
            overflow: 'auto',
            position: 'relative',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'radial-gradient(ellipse at top left, rgba(255, 0, 255, 0.05) 0%, transparent 50%), radial-gradient(ellipse at bottom right, rgba(0, 255, 204, 0.05) 0%, transparent 50%)',
              pointerEvents: 'none',
            },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}