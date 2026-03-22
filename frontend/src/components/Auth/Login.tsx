import { useState } from 'react';
import { Box, Card, CardContent, TextField, Button, Typography, Alert, CircularProgress } from '@mui/material';
import { Lock, Shield } from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(username, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#000000',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(circle at 30% 70%, rgba(255, 0, 255, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 70% 30%, rgba(0, 255, 204, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 50% 50%, rgba(0, 212, 255, 0.1) 0%, transparent 70%)
          `,
          animation: 'pulse 8s ease-in-out infinite',
          '@keyframes pulse': {
            '0%, 100%': { opacity: 0.5 },
            '50%': { opacity: 1 },
          },
        },
      }}
    >
      <Card sx={{
        maxWidth: 400,
        width: '100%',
        mx: 2,
        bgcolor: 'rgba(13, 2, 33, 0.95)',
        border: '1px solid rgba(0, 255, 204, 0.4)',
        boxShadow: '0 0 40px rgba(0, 255, 204, 0.3), inset 0 0 50px rgba(0, 0, 0, 0.5)',
        position: 'relative',
        zIndex: 1,
      }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              bgcolor: 'rgba(0, 255, 204, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2,
              boxShadow: '0 0 30px rgba(0, 255, 204, 0.4)',
              border: '2px solid rgba(0, 255, 204, 0.3)',
            }}>
              <Shield sx={{ fontSize: 48, color: '#00ffcc', filter: 'drop-shadow(0 0 10px #00ffcc)' }} />
            </Box>
            <Typography variant="h3" sx={{
              fontWeight: 700,
              color: '#00ffcc',
              textShadow: '0 0 10px #00ffcc, 0 0 20px #00ffcc, 0 0 30px #00ffcc',
              letterSpacing: 4,
            }}>
              RAKSHAK
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Military Intelligence Dashboard
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{
              mb: 2,
              bgcolor: 'rgba(255, 7, 58, 0.2)',
              border: '1px solid #ff073a',
              boxShadow: '0 0 10px rgba(255, 7, 58, 0.3)',
            }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              margin="normal"
              required
              autoFocus
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'rgba(0, 255, 204, 0.3)' },
                  '&:hover fieldset': { borderColor: 'rgba(0, 255, 204, 0.6)' },
                  '&.Mui-focused fieldset': { borderColor: '#00ffcc', boxShadow: '0 0 15px rgba(0, 255, 204, 0.3)' },
                },
                '& .MuiInputLabel-root.Mui-focused': { color: '#00ffcc' },
              }}
            />
            <TextField
              fullWidth
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'rgba(0, 255, 204, 0.3)' },
                  '&:hover fieldset': { borderColor: 'rgba(0, 255, 204, 0.6)' },
                  '&.Mui-focused fieldset': { borderColor: '#00ffcc', boxShadow: '0 0 15px rgba(0, 255, 204, 0.3)' },
                },
                '& .MuiInputLabel-root.Mui-focused': { color: '#00ffcc' },
              }}
            />
            <Button
              fullWidth
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                mt: 3,
                bgcolor: 'transparent',
                border: '2px solid #00ffcc',
                color: '#00ffcc',
                fontWeight: 700,
                fontSize: '1.1rem',
                boxShadow: '0 0 20px rgba(0, 255, 204, 0.3)',
                '&:hover': {
                  bgcolor: 'rgba(0, 255, 204, 0.2)',
                  boxShadow: '0 0 30px rgba(0, 255, 204, 0.6)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'ENTER'}
            </Button>
          </form>

          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 3 }}>
            Default: <span style={{ color: '#00ffcc' }}>admin</span> / <span style={{ color: '#00ffcc' }}>admin123</span>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}