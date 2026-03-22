import { Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Toolbar } from '@mui/material';
import { Dashboard, Map, Assessment, Warning, Radar } from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';

const drawerWidth = 240;

const menuItems = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard', color: '#00ffcc' },
  { text: 'Intelligence', icon: <Assessment />, path: '/intelligence', color: '#ff00ff' },
  { text: 'Assets', icon: <Radar />, path: '/assets', color: '#00d4ff' },
  { text: 'Alerts', icon: <Warning />, path: '/alerts', color: '#ff073a' },
  { text: 'Map', icon: <Map />, path: '/map', color: '#ffea00' },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          bgcolor: 'rgba(13, 2, 33, 0.95)',
          borderRight: '1px solid rgba(0, 255, 204, 0.2)',
          boxShadow: '5px 0 30px rgba(0, 0, 0, 0.5)',
        },
      }}
    >
      <Toolbar />
      <Box sx={{ overflow: 'auto', py: 2 }}>
        <List>
          {menuItems.map((item) => {
            const isSelected = location.pathname === item.path;
            return (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  selected={isSelected}
                  onClick={() => navigate(item.path)}
                  sx={{
                    mx: 1,
                    borderRadius: 1,
                    mb: 0.5,
                    transition: 'all 0.3s ease',
                    '&.Mui-selected': {
                      bgcolor: `${item.color}15`,
                      borderLeft: `3px solid ${item.color}`,
                      boxShadow: `0 0 15px ${item.color}30, inset 0 0 20px ${item.color}10`,
                      '&:hover': {
                        bgcolor: `${item.color}25`,
                      },
                    },
                    '&:hover': {
                      bgcolor: 'rgba(0, 255, 204, 0.08)',
                      boxShadow: '0 0 10px rgba(0, 255, 204, 0.2)',
                    },
                  }}
                >
                  <ListItemIcon sx={{
                    color: isSelected ? item.color : 'rgba(255, 255, 255, 0.7)',
                    filter: isSelected ? `drop-shadow(0 0 8px ${item.color})` : 'none',
                    minWidth: 40,
                  }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    sx={{
                      '& .MuiTypography-root': {
                        fontWeight: isSelected ? 700 : 400,
                        color: isSelected ? item.color : 'rgba(255, 255, 255, 0.8)',
                        textShadow: isSelected ? `0 0 10px ${item.color}` : 'none',
                        letterSpacing: isSelected ? 1 : 0,
                      },
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>
    </Drawer>
  );
}