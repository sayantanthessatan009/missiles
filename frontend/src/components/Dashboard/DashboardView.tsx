import { useState, useEffect } from 'react';
import { Box, Grid, Typography, Card, CardContent } from '@mui/material';
import { Shield } from '@mui/icons-material';
import StatsCards from './StatsCards';
import ActivityFeed from './ActivityFeed';
import api from '../../services/api';
import { useSocket } from '../../contexts/SocketContext';
import { IntelligenceReport, Asset, Alert } from '../../types';

export default function Dashboard() {
  const [intelligence, setIntelligence] = useState<IntelligenceReport[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [threatLevel, setThreatLevel] = useState('low');
  const { socket } = useSocket();

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('intelligence:new', (data: IntelligenceReport) => {
        setIntelligence((prev) => [data, ...prev].slice(0, 10));
      });

      socket.on('asset:update', (data: Asset) => {
        setAssets((prev) => {
          const index = prev.findIndex((a) => a.asset_id === data.asset_id);
          if (index >= 0) {
            const updated = [...prev];
            updated[index] = data;
            return updated;
          }
          return [data, ...prev];
        });
      });

      socket.on('alert:new', (data: Alert) => {
        setAlerts((prev) => [data, ...prev].slice(0, 10));
      });

      socket.on('threat:update', (data: { level: string }) => {
        setThreatLevel(data.level);
      });

      return () => {
        socket.off('intelligence:new');
        socket.off('asset:update');
        socket.off('alert:new');
        socket.off('threat:update');
      };
    }
  }, [socket]);

  const fetchData = async () => {
    try {
      const [intelRes, assetsRes, alertsRes] = await Promise.all([
        api.get('/intelligence?limit=10'),
        api.get('/assets?limit=50'),
        api.get('/alerts?limit=10'),
      ]);

      setIntelligence(intelRes.data.reports || []);
      setAssets(assetsRes.data.assets || []);
      setAlerts(alertsRes.data.alerts || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  };

  const stats = {
    intelligence: intelligence.length,
    assets: assets.length,
    alerts: alerts.filter((a) => !a.acknowledged).length,
    threatLevel,
  };

  const getThreatColor = (level: string) => {
    switch (level) {
      case 'critical': return { color: '#ff073a', glow: '#ff073a', shadow: '0 0 30px #ff073a' };
      case 'high': return { color: '#ffea00', glow: '#ffea00', shadow: '0 0 30px #ffea00' };
      case 'medium': return { color: '#ff9800', glow: '#ff9800', shadow: '0 0 20px #ff9800' };
      default: return { color: '#39ff14', glow: '#39ff14', shadow: '0 0 30px #39ff14' };
    }
  };

  const threat = getThreatColor(threatLevel);

  return (
    <Box>
      <Typography variant="h4" sx={{
        mb: 3,
        fontWeight: 600,
        color: '#00ffcc',
        textShadow: '0 0 10px #00ffcc, 0 0 20px #00ffcc',
      }}>
        Command Dashboard
      </Typography>

      <StatsCards stats={stats} />

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={8}>
          <ActivityFeed intelligence={intelligence} />
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{
            bgcolor: 'rgba(13, 2, 33, 0.9)',
            border: `1px solid ${threat.color}40`,
            boxShadow: `0 0 25px ${threat.color}30, inset 0 0 30px rgba(0, 0, 0, 0.3)`,
          }}>
            <CardContent>
              <Typography variant="h6" sx={{
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                color: '#00ffcc',
              }}>
                <Shield sx={{ color: threat.color, filter: `drop-shadow(0 0 8px ${threat.glow})` }} />
                Threat Level
              </Typography>
              <Box
                sx={{
                  p: 3,
                  borderRadius: 2,
                  textAlign: 'center',
                  bgcolor: `${threat.color}10`,
                  border: `1px solid ${threat.color}30`,
                  boxShadow: threat.shadow,
                }}
              >
                <Typography
                  variant="h2"
                  sx={{
                    fontWeight: 700,
                    color: threat.color,
                    textShadow: `0 0 20px ${threat.glow}, 0 0 40px ${threat.glow}`,
                    letterSpacing: 4,
                  }}
                >
                  {threatLevel.toUpperCase()}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}