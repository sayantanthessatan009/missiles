import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Collapse,
} from '@mui/material';
import { Visibility, VisibilityOff, Radar, Flight, DirectionsBoat } from '@mui/icons-material';
import api from '../../services/api';
import { Asset } from '../../types';
import { useSocket } from '../../contexts/SocketContext';

export default function AssetList() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [filter, setFilter] = useState({ type: '', status: '' });
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const { socket } = useSocket();

  useEffect(() => {
    fetchAssets();

    if (socket) {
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

      return () => {
        socket.off('asset:update');
      };
    }
  }, [socket]);

  const fetchAssets = async () => {
    try {
      const params = new URLSearchParams();
      if (filter.type) params.append('type', filter.type);
      if (filter.status) params.append('status', filter.status);

      const response = await api.get(`/assets?${params.toString()}`);
      setAssets(response.data.assets || []);
    } catch (error) {
      console.error('Failed to fetch assets:', error);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, [filter]);

  const toggleExpand = (assetId: string) => {
    setExpandedRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(assetId)) {
        newSet.delete(assetId);
      } else {
        newSet.add(assetId);
      }
      return newSet;
    });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'ship':
        return <DirectionsBoat sx={{ color: '#00d4ff' }} />;
      case 'aircraft':
        return <Flight sx={{ color: '#ff00ff' }} />;
      default:
        return <Radar sx={{ color: '#00ffcc' }} />;
    }
  };

  const assetTypes = [...new Set(assets.map((a) => a.asset_type))];
  const statusCounts = assets.reduce(
    (acc, a) => {
      acc[a.status || 'unknown'] = (acc[a.status || 'unknown'] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600, color: '#00ffcc', textShadow: '0 0 10px #00ffcc' }}>
        Asset Tracking
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        {Object.entries(statusCounts).map(([status, count]) => (
          <Grid item xs={6} sm={3} key={status}>
            <Card sx={{ bgcolor: 'rgba(13, 2, 33, 0.9)', border: '1px solid rgba(0, 255, 204, 0.3)' }}>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h3" sx={{ color: status === 'active' ? '#39ff14' : '#ffea00', textShadow: `0 0 20px ${status === 'active' ? '#39ff14' : '#ffea00'}` }}>
                  {count}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                  {status} Assets
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={{ mb: 3, bgcolor: 'rgba(13, 2, 33, 0.9)', border: '1px solid rgba(0, 255, 204, 0.3)' }}>
        <CardContent sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Asset Type</InputLabel>
            <Select
              value={filter.type}
              label="Asset Type"
              onChange={(e) => setFilter({ ...filter, type: e.target.value })}
            >
              <MenuItem value="">All Types</MenuItem>
              {assetTypes.map((type) => (
                <MenuItem key={type} value={type} sx={{ textTransform: 'capitalize' }}>
                  {type}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={filter.status}
              label="Status"
              onChange={(e) => setFilter({ ...filter, status: e.target.value })}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
              <MenuItem value="maintenance">Maintenance</MenuItem>
            </Select>
          </FormControl>
        </CardContent>
      </Card>

      <Card sx={{ bgcolor: 'rgba(13, 2, 33, 0.9)', border: '1px solid rgba(0, 255, 204, 0.3)' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Asset ID</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Name</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Type</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Position (Lat, Lng)</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Speed</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Heading</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Status</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Last Update</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {assets.map((asset) => (
                <>
                  <TableRow key={asset.asset_id} hover sx={{ '&:hover': { backgroundColor: 'rgba(0, 255, 204, 0.05)' } }}>
                    <TableCell sx={{ fontFamily: 'monospace', color: '#ff00ff' }}>{asset.asset_id}</TableCell>
                    <TableCell>{asset.name}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getTypeIcon(asset.asset_type)}
                        <span style={{ textTransform: 'capitalize' }}>{asset.asset_type}</span>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.85rem', color: '#00d4ff' }}>
                      {asset.lat?.toFixed(4)}, {asset.lng?.toFixed(4)}
                    </TableCell>
                    <TableCell sx={{ color: '#39ff14' }}>{asset.speed || 0} kts</TableCell>
                    <TableCell>{asset.heading || 0}°</TableCell>
                    <TableCell>
                      <Chip
                        label={asset.status}
                        size="small"
                        color={asset.status === 'active' ? 'success' : 'default'}
                        variant="outlined"
                        sx={{ boxShadow: '0 0 5px currentColor' }}
                      />
                    </TableCell>
                    <TableCell>{asset.last_update ? new Date(asset.last_update).toLocaleString() : '-'}</TableCell>
                    <TableCell>
                      <IconButton size="small" onClick={() => toggleExpand(asset.asset_id)} sx={{ color: expandedRows.has(asset.asset_id) ? '#00ffcc' : 'inherit' }}>
                        {expandedRows.has(asset.asset_id) ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={9} sx={{ py: 0, border: 0 }}>
                      <Collapse in={expandedRows.has(asset.asset_id)} timeout="auto" unmountOnExit>
                        <Box sx={{ p: 2, mb: 1, bgcolor: 'rgba(0, 0, 0, 0.3)', borderRadius: 1, border: '1px solid rgba(0, 255, 204, 0.2)' }}>
                          <Typography variant="subtitle2" sx={{ color: '#00ffcc', mb: 1 }}>Asset Details</Typography>
                          <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                              <Typography variant="body2" sx={{ color: '#b3b3b3' }}>
                                <strong style={{ color: '#00ffcc' }}>Asset ID:</strong> {asset.asset_id}
                              </Typography>
                              <Typography variant="body2" sx={{ color: '#b3b3b3' }}>
                                <strong style={{ color: '#00ffcc' }}>Name:</strong> {asset.name}
                              </Typography>
                              <Typography variant="body2" sx={{ color: '#b3b3b3' }}>
                                <strong style={{ color: '#00ffcc' }}>Type:</strong> {asset.asset_type}
                              </Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                              <Typography variant="body2" sx={{ color: '#b3b3b3' }}>
                                <strong style={{ color: '#00ffcc' }}>Speed:</strong> {asset.speed || 0} kts
                              </Typography>
                              <Typography variant="body2" sx={{ color: '#b3b3b3' }}>
                                <strong style={{ color: '#00ffcc' }}>Heading:</strong> {asset.heading || 0}°
                              </Typography>
                              <Typography variant="body2" sx={{ color: '#b3b3b3' }}>
                                <strong style={{ color: '#00ffcc' }}>Status:</strong> {asset.status}
                              </Typography>
                            </Grid>
                          </Grid>
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}