import { AppBar, Toolbar, Typography, Box, IconButton, Chip, Avatar, Menu, MenuItem } from '@mui/material';
import { Notifications, Wifi, WifiOff, AccountCircle, Shield } from '@mui/icons-material';
import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';

export default function Header() {
  const { user, logout } = useAuth();
  const { isConnected } = useSocket();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <AppBar position="sticky" elevation={0} sx={{
      borderBottom: '1px solid rgba(0, 255, 204, 0.3)',
      boxShadow: '0 0 20px rgba(0, 255, 204, 0.2)',
    }}>
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Shield sx={{ color: '#00ffcc', filter: 'drop-shadow(0 0 8px #00ffcc)' }} />
          <Typography variant="h5" sx={{
            flexGrow: 1,
            fontWeight: 700,
            color: '#00ffcc',
            textShadow: '0 0 10px #00ffcc, 0 0 20px #00ffcc',
            letterSpacing: 3,
          }}>
            RAKSHAK
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Chip
            icon={isConnected ? <Wifi sx={{ filter: 'drop-shadow(0 0 5px #39ff14)' }} /> : <WifiOff sx={{ filter: 'drop-shadow(0 0 5px #ff073a)' }} />}
            label={isConnected ? 'CONNECTED' : 'DISCONNECTED'}
            color={isConnected ? 'success' : 'error'}
            size="small"
            sx={{
              bgcolor: isConnected ? 'rgba(57, 255, 20, 0.15)' : 'rgba(255, 7, 58, 0.15)',
              border: `1px solid ${isConnected ? '#39ff14' : '#ff073a'}`,
              boxShadow: `0 0 10px ${isConnected ? 'rgba(57, 255, 20, 0.3)' : 'rgba(255, 7, 58, 0.3)'}`,
              fontWeight: 600,
              '& .MuiChip-icon': {
                color: isConnected ? '#39ff14' : '#ff073a',
              },
            }}
          />

          <IconButton color="inherit" sx={{
            '&:hover': {
              bgcolor: 'rgba(0, 255, 204, 0.2)',
              boxShadow: '0 0 15px rgba(0, 255, 204, 0.5)',
            },
          }}>
            <Notifications sx={{ color: '#00ffcc' }} />
          </IconButton>

          <IconButton onClick={handleMenu} sx={{
            '&:hover': {
              bgcolor: 'rgba(0, 255, 204, 0.2)',
              boxShadow: '0 0 15px rgba(0, 255, 204, 0.5)',
            },
          }}>
            <Avatar sx={{
              width: 32,
              height: 32,
              bgcolor: 'rgba(0, 255, 204, 0.2)',
              border: '1px solid #00ffcc',
              boxShadow: '0 0 10px rgba(0, 255, 204, 0.3)',
            }}>
              <AccountCircle sx={{ color: '#00ffcc' }} />
            </Avatar>
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            PaperProps={{
              sx: {
                bgcolor: 'rgba(13, 2, 33, 0.95)',
                border: '1px solid rgba(0, 255, 204, 0.3)',
                boxShadow: '0 0 20px rgba(0, 255, 204, 0.2)',
              },
            }}
          >
            <MenuItem disabled>
              <Box>
                <Typography variant="subtitle2" sx={{ color: '#00ffcc' }}>{user?.username}</Typography>
                <Typography variant="caption" sx={{ color: '#ff00ff', textTransform: 'uppercase' }}>
                  {user?.role}
                </Typography>
              </Box>
            </MenuItem>
            <MenuItem onClick={logout} sx={{
              '&:hover': {
                bgcolor: 'rgba(255, 7, 58, 0.2)',
                color: '#ff073a',
              },
            }}>
              Logout
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}