import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  IconButton,
  Button,
  Divider,
} from '@mui/material';
import { Warning, CheckCircle, Error, Info, Delete } from '@mui/icons-material';
import api from '../../services/api';
import { Alert } from '../../types';
import { useSocket } from '../../contexts/SocketContext';

export default function AlertPanel() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filter, setFilter] = useState<'all' | 'unacknowledged' | 'acknowledged'>('all');
  const { socket } = useSocket();

  useEffect(() => {
    fetchAlerts();

    if (socket) {
      socket.on('alert:new', (data: Alert) => {
        setAlerts((prev) => [data, ...prev]);
      });

      return () => {
        socket.off('alert:new');
      };
    }
  }, [socket]);

  const fetchAlerts = async () => {
    try {
      const response = await api.get('/alerts');
      setAlerts(response.data.alerts || []);
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    }
  };

  const handleAcknowledge = async (id: number) => {
    try {
      await api.put(`/alerts/${id}/acknowledge`);
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a))
      );
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/alerts/${id}`);
      setAlerts((prev) => prev.filter((a) => a.id !== id));
    } catch (error) {
      console.error('Failed to delete alert:', error);
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
        return <Error sx={{ color: '#ff073a', filter: 'drop-shadow(0 0 8px #ff073a)' }} />;
      case 'high':
        return <Warning sx={{ color: '#ffea00', filter: 'drop-shadow(0 0 8px #ffea00)' }} />;
      case 'medium':
        return <Info sx={{ color: '#00d4ff', filter: 'drop-shadow(0 0 8px #00d4ff)' }} />;
      default:
        return <Info sx={{ color: '#39ff14', filter: 'drop-shadow(0 0 8px #39ff14)' }} />;
    }
  };

  const filteredAlerts = alerts.filter((alert) => {
    if (filter === 'unacknowledged') return !alert.acknowledged;
    if (filter === 'acknowledged') return alert.acknowledged;
    return true;
  });

  const unacknowledgedCount = alerts.filter((a) => !a.acknowledged).length;

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600, color: '#00ffcc', textShadow: '0 0 10px #00ffcc' }}>
        Alert Management
      </Typography>

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <Button
          variant={filter === 'all' ? 'contained' : 'outlined'}
          onClick={() => setFilter('all')}
          sx={{
            borderColor: '#00ffcc',
            color: filter === 'all' ? '#000' : '#00ffcc',
            boxShadow: filter === 'all' ? '0 0 15px rgba(0, 255, 204, 0.5)' : 'none',
            '&:hover': { boxShadow: '0 0 20px rgba(0, 255, 204, 0.5)' },
          }}
        >
          All ({alerts.length})
        </Button>
        <Button
          variant={filter === 'unacknowledged' ? 'contained' : 'outlined'}
          onClick={() => setFilter('unacknowledged')}
          sx={{
            borderColor: '#ff073a',
            color: filter === 'unacknowledged' ? '#fff' : '#ff073a',
            boxShadow: filter === 'unacknowledged' ? '0 0 15px rgba(255, 7, 58, 0.5)' : 'none',
            '&:hover': { boxShadow: '0 0 20px rgba(255, 7, 58, 0.5)' },
          }}
        >
          Unacknowledged ({unacknowledgedCount})
        </Button>
        <Button
          variant={filter === 'acknowledged' ? 'contained' : 'outlined'}
          onClick={() => setFilter('acknowledged')}
          sx={{
            borderColor: '#39ff14',
            color: filter === 'acknowledged' ? '#000' : '#39ff14',
            boxShadow: filter === 'acknowledged' ? '0 0 15px rgba(57, 255, 20, 0.5)' : 'none',
            '&:hover': { boxShadow: '0 0 20px rgba(57, 255, 20, 0.5)' },
          }}
        >
          Acknowledged ({alerts.filter((a) => a.acknowledged).length})
        </Button>
      </Box>

      <Card sx={{ bgcolor: 'rgba(13, 2, 33, 0.9)', border: '1px solid rgba(0, 255, 204, 0.3)' }}>
        <List>
          {filteredAlerts.length === 0 ? (
            <ListItem>
              <ListItemText
                primary="No alerts"
                secondary="No alerts match the current filter"
              />
            </ListItem>
          ) : (
            filteredAlerts.map((alert, index) => (
              <Box key={alert.id}>
                <ListItem
                  secondaryAction={
                    <Box>
                      {!alert.acknowledged && (
                        <IconButton
                          onClick={() => handleAcknowledge(alert.id)}
                          sx={{
                            color: '#39ff14',
                            '&:hover': { boxShadow: '0 0 15px rgba(57, 255, 20, 0.5)' },
                          }}
                        >
                          <CheckCircle />
                        </IconButton>
                      )}
                      <IconButton
                        onClick={() => handleDelete(alert.id)}
                        sx={{
                          color: '#ff073a',
                          '&:hover': { boxShadow: '0 0 15px rgba(255, 7, 58, 0.5)' },
                        }}
                      >
                        <Delete />
                      </IconButton>
                    </Box>
                  }
                  sx={{
                    opacity: alert.acknowledged ? 0.6 : 1,
                    '&:hover': { bgcolor: 'rgba(0, 255, 204, 0.05)' },
                  }}
                >
                  <ListItemIcon>{getSeverityIcon(alert.severity)}</ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
                        <Typography variant="subtitle2" sx={{ color: '#ffffff' }}>{alert.message}</Typography>
                        <Chip
                          label={alert.severity?.toUpperCase()}
                          size="small"
                          sx={{
                            bgcolor: alert.severity === 'critical' ? 'rgba(255, 7, 58, 0.2)' :
                                     alert.severity === 'high' ? 'rgba(255, 234, 0, 0.2)' :
                                     alert.severity === 'medium' ? 'rgba(0, 212, 255, 0.2)' :
                                     'rgba(57, 255, 20, 0.2)',
                            color: alert.severity === 'critical' ? '#ff073a' :
                                   alert.severity === 'high' ? '#ffea00' :
                                   alert.severity === 'medium' ? '#00d4ff' :
                                   '#39ff14',
                            boxShadow: '0 0 8px currentColor',
                          }}
                        />
                        <Chip
                          label={alert.alert_type}
                          size="small"
                          variant="outlined"
                          sx={{ borderColor: 'rgba(0, 255, 204, 0.5)', color: '#00ffcc' }}
                        />
                        {alert.acknowledged && (
                          <Chip
                            label="Acknowledged"
                            size="small"
                            sx={{ bgcolor: 'rgba(57, 255, 20, 0.2)', color: '#39ff14', boxShadow: '0 0 8px #39ff14' }}
                          />
                        )}
                      </Box>
                    }
                    secondary={
                      <Typography variant="caption" sx={{ color: '#00d4ff' }}>
                        {new Date(alert.created_at).toLocaleString()}
                      </Typography>
                    }
                  />
                </ListItem>
                {index < filteredAlerts.length - 1 && <Divider sx={{ borderColor: 'rgba(0, 255, 204, 0.1)' }} />}
              </Box>
            ))
          )}
        </List>
      </Card>
    </Box>
  );
}