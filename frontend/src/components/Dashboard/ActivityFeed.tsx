import { Card, CardContent, Typography, List, ListItem, ListItemText, Chip, Box } from '@mui/material';
import { IntelligenceReport } from '../../types';

interface ActivityFeedProps {
  intelligence: IntelligenceReport[];
}

export default function ActivityFeed({ intelligence }: ActivityFeedProps) {
  const getThreatColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'critical':
        return { bg: 'rgba(255, 7, 58, 0.2)', border: '#ff073a', color: '#ff073a' };
      case 'high':
        return { bg: 'rgba(255, 234, 0, 0.2)', border: '#ffea00', color: '#ffea00' };
      case 'medium':
        return { bg: 'rgba(0, 212, 255, 0.2)', border: '#00d4ff', color: '#00d4ff' };
      default:
        return { bg: 'rgba(57, 255, 20, 0.2)', border: '#39ff14', color: '#39ff14' };
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString();
  };

  return (
    <Card sx={{
      bgcolor: 'rgba(13, 2, 33, 0.9)',
      border: '1px solid rgba(0, 255, 204, 0.3)',
      boxShadow: '0 0 20px rgba(0, 255, 204, 0.15)',
    }}>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2, color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>
          Recent Intelligence
        </Typography>
        {intelligence.length === 0 ? (
          <Typography color="text.secondary">No recent intelligence reports</Typography>
        ) : (
          <List disablePadding>
            {intelligence.map((item, index) => {
              const threat = getThreatColor(item.threat_level);
              return (
                <ListItem
                  key={item.id}
                  sx={{
                    px: 0,
                    borderBottom: index < intelligence.length - 1 ? '1px solid rgba(0, 255, 204, 0.1)' : 'none',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      bgcolor: 'rgba(0, 255, 204, 0.05)',
                    },
                  }}
                >
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Typography variant="subtitle2" sx={{ color: '#ffffff' }}>{item.title}</Typography>
                        <Chip
                          label={item.threat_level?.toUpperCase()}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            bgcolor: threat.bg,
                            border: `1px solid ${threat.border}`,
                            color: threat.color,
                            boxShadow: `0 0 8px ${threat.color}`,
                          }}
                        />
                      </Box>
                    }
                    secondary={
                      <>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                          {item.description?.substring(0, 100)}
                          {item.description?.length > 100 ? '...' : ''}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#00d4ff' }}>
                          {item.source} | {item.region} | {formatDate(item.created_at)}
                        </Typography>
                      </>
                    }
                  />
                </ListItem>
              );
            })}
          </List>
        )}
      </CardContent>
    </Card>
  );
}