import { Grid, Card, CardContent, Typography, Box } from '@mui/material';
import { Warning, Assessment, Radar, Shield } from '@mui/icons-material';

interface StatsProps {
  stats: {
    intelligence: number;
    assets: number;
    alerts: number;
    threatLevel: string;
  };
}

export default function StatsCards({ stats }: StatsProps) {
  const cards = [
    {
      title: 'Intelligence Reports',
      value: stats.intelligence,
      icon: <Assessment />,
      color: '#00ffcc',
      glow: '#00ffcc',
    },
    {
      title: 'Tracked Assets',
      value: stats.assets,
      icon: <Radar />,
      color: '#ff00ff',
      glow: '#ff00ff',
    },
    {
      title: 'Active Alerts',
      value: stats.alerts,
      icon: <Warning />,
      color: stats.alerts > 0 ? '#ff073a' : '#39ff14',
      glow: stats.alerts > 0 ? '#ff073a' : '#39ff14',
    },
    {
      title: 'Threat Level',
      value: stats.threatLevel.toUpperCase(),
      icon: <Shield />,
      color:
        stats.threatLevel === 'critical'
          ? '#ff073a'
          : stats.threatLevel === 'high'
            ? '#ffea00'
            : '#39ff14',
      glow:
        stats.threatLevel === 'critical'
          ? '#ff073a'
          : stats.threatLevel === 'high'
            ? '#ffea00'
            : '#39ff14',
    },
  ];

  return (
    <Grid container spacing={3}>
      {cards.map((card) => (
        <Grid item xs={12} sm={6} md={3} key={card.title}>
          <Card sx={{
            bgcolor: 'rgba(13, 2, 33, 0.9)',
            border: `1px solid ${card.glow}40`,
            boxShadow: `0 0 20px ${card.glow}30, inset 0 0 30px rgba(0, 0, 0, 0.3)`,
            transition: 'all 0.3s ease',
            '&:hover': {
              borderColor: card.glow,
              boxShadow: `0 0 30px ${card.glow}50, inset 0 0 30px rgba(0, 0, 0, 0.3)`,
            },
          }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: `${card.color}15`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: `0 0 15px ${card.color}30`,
                }}
              >
                {card.icon && (
                  <Typography sx={{ color: card.color, fontSize: 24, filter: `drop-shadow(0 0 5px ${card.color})` }}>
                    {card.icon}
                  </Typography>
                )}
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  {card.title}
                </Typography>
                <Typography variant="h4" sx={{
                  fontWeight: 700,
                  color: card.color,
                  textShadow: `0 0 10px ${card.glow}, 0 0 20px ${card.glow}`,
                }}>
                  {card.value}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}