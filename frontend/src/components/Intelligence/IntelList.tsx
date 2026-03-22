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
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Collapse,
} from '@mui/material';
import { Search, Visibility, VisibilityOff, Delete } from '@mui/icons-material';
import api from '../../services/api';
import { IntelligenceReport } from '../../types';
import { useSocket } from '../../contexts/SocketContext';

export default function IntelList() {
  const [reports, setReports] = useState<IntelligenceReport[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState({ status: '', threat_level: '' });
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const { socket } = useSocket();

  useEffect(() => {
    fetchReports();

    if (socket) {
      socket.on('intelligence:new', (data: IntelligenceReport) => {
        setReports((prev) => [data, ...prev]);
      });

      socket.on('intelligence:update', (data: IntelligenceReport) => {
        setReports((prev) => prev.map((r) => (r.id === data.id ? data : r)));
      });

      socket.on('intelligence:delete', (data: { id: number }) => {
        setReports((prev) => prev.filter((r) => r.id !== data.id));
      });

      return () => {
        socket.off('intelligence:new');
        socket.off('intelligence:update');
        socket.off('intelligence:delete');
      };
    }
  }, [socket]);

  const fetchReports = async () => {
    try {
      const params = new URLSearchParams();
      if (filter.status) params.append('status', filter.status);
      if (filter.threat_level) params.append('threat_level', filter.threat_level);

      const response = await api.get(`/intelligence?${params.toString()}`);
      setReports(response.data.reports || []);
    } catch (error) {
      console.error('Failed to fetch intelligence:', error);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [filter]);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this report?')) return;
    try {
      await api.delete(`/intelligence/${id}`);
    } catch (error) {
      console.error('Failed to delete report:', error);
    }
  };

  const toggleExpand = (id: number) => {
    setExpandedRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const filteredReports = reports.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.description?.toLowerCase().includes(search.toLowerCase()) ||
      r.region?.toLowerCase().includes(search.toLowerCase())
  );

  const getThreatColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'critical':
        return 'error';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      default:
        return 'success';
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600, color: '#00ffcc', textShadow: '0 0 10px #00ffcc' }}>
        Intelligence Reports
      </Typography>

      <Card sx={{ mb: 3, bgcolor: 'rgba(13, 2, 33, 0.9)', border: '1px solid rgba(0, 255, 204, 0.3)' }}>
        <CardContent sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Search reports..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            size="small"
            sx={{ minWidth: 300 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: '#00ffcc' }} />
                </InputAdornment>
              ),
            }}
          />
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={filter.status}
              label="Status"
              onChange={(e) => setFilter({ ...filter, status: e.target.value })}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="resolved">Resolved</MenuItem>
              <MenuItem value="archived">Archived</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Threat Level</InputLabel>
            <Select
              value={filter.threat_level}
              label="Threat Level"
              onChange={(e) => setFilter({ ...filter, threat_level: e.target.value })}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="critical">Critical</MenuItem>
              <MenuItem value="high">High</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="low">Low</MenuItem>
            </Select>
          </FormControl>
        </CardContent>
      </Card>

      <Card sx={{ bgcolor: 'rgba(13, 2, 33, 0.9)', border: '1px solid rgba(0, 255, 204, 0.3)' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Title</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Category</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Threat Level</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Region</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Source</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Status</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Date</TableCell>
                <TableCell sx={{ color: '#00ffcc', textShadow: '0 0 5px #00ffcc' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredReports.map((report) => (
                <>
                  <TableRow key={report.id} hover sx={{ '&:hover': { backgroundColor: 'rgba(0, 255, 204, 0.05)' } }}>
                    <TableCell>{report.title}</TableCell>
                    <TableCell>{report.category}</TableCell>
                    <TableCell>
                      <Chip
                        label={report.threat_level}
                        size="small"
                        color={getThreatColor(report.threat_level)}
                        sx={{ boxShadow: '0 0 8px currentColor' }}
                      />
                    </TableCell>
                    <TableCell>{report.region}</TableCell>
                    <TableCell>{report.source}</TableCell>
                    <TableCell>
                      <Chip
                        label={report.status}
                        size="small"
                        variant="outlined"
                        color={report.status === 'active' ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell>{new Date(report.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <IconButton size="small" onClick={() => toggleExpand(report.id)} sx={{ color: expandedRows.has(report.id) ? '#00ffcc' : 'inherit' }}>
                        {expandedRows.has(report.id) ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                      <IconButton size="small" onClick={() => handleDelete(report.id)} sx={{ '&:hover': { color: '#ff073a' } }}>
                        <Delete />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={8} sx={{ py: 0, border: 0 }}>
                      <Collapse in={expandedRows.has(report.id)} timeout="auto" unmountOnExit>
                        <Box sx={{ p: 2, mb: 1, bgcolor: 'rgba(0, 0, 0, 0.3)', borderRadius: 1, border: '1px solid rgba(0, 255, 204, 0.2)' }}>
                          <Typography variant="subtitle2" sx={{ color: '#00ffcc', mb: 1 }}>Description</Typography>
                          <Typography variant="body2" sx={{ color: '#b3b3b3' }}>
                            {report.description || 'No description available'}
                          </Typography>
                          {report.location_lat && report.location_lng && (
                            <Typography variant="body2" sx={{ color: '#00d4ff', mt: 1 }}>
                              📍 Location: {report.location_lat}, {report.location_lng}
                            </Typography>
                          )}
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