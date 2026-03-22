import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#00ffcc',
      light: '#66ffda',
      dark: '#00b38f',
    },
    secondary: {
      main: '#ff00ff',
      light: '#ff66ff',
      dark: '#b300b3',
    },
    background: {
      default: '#000000',
      paper: '#0d0221',
    },
    error: {
      main: '#ff073a',
    },
    warning: {
      main: '#ffea00',
    },
    success: {
      main: '#39ff14',
    },
    info: {
      main: '#00d4ff',
    },
    text: {
      primary: '#ffffff',
      secondary: '#b3b3b3',
    },
    divider: 'rgba(0, 255, 204, 0.2)',
  },
  typography: {
    fontFamily: '"Orbitron", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      textShadow: '0 0 10px #00ffcc, 0 0 20px #00ffcc, 0 0 30px #00ffcc',
    },
    h2: {
      fontWeight: 700,
      textShadow: '0 0 10px #00ffcc, 0 0 20px #00ffcc',
    },
    h3: {
      fontWeight: 600,
      textShadow: '0 0 8px #00ffcc',
    },
    h4: {
      fontWeight: 600,
      textShadow: '0 0 8px #00ffcc',
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: 'radial-gradient(ellipse at top, #1a0033 0%, #000000 50%, #000000 100%)',
          minHeight: '100vh',
          '&::before': {
            content: '""',
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `
              radial-gradient(circle at 20% 80%, rgba(255, 0, 255, 0.1) 0%, transparent 50%),
              radial-gradient(circle at 80% 20%, rgba(0, 255, 204, 0.1) 0%, transparent 50%),
              radial-gradient(circle at 50% 50%, rgba(0, 212, 255, 0.05) 0%, transparent 70%)
            `,
            pointerEvents: 'none',
            zIndex: -1,
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: 'rgba(13, 2, 33, 0.9)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(0, 255, 204, 0.3)',
          boxShadow: '0 0 20px rgba(0, 255, 204, 0.2), inset 0 0 20px rgba(0, 0, 0, 0.5)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: 'rgba(13, 2, 33, 0.8)',
          border: '1px solid rgba(0, 255, 204, 0.2)',
          boxShadow: '0 0 15px rgba(0, 255, 204, 0.1)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: 'rgba(13, 2, 33, 0.9)',
          border: '1px solid rgba(0, 255, 204, 0.3)',
          boxShadow: '0 0 20px rgba(0, 255, 204, 0.15), inset 0 0 30px rgba(0, 0, 0, 0.3)',
          transition: 'all 0.3s ease',
          '&:hover': {
            borderColor: 'rgba(0, 255, 204, 0.6)',
            boxShadow: '0 0 30px rgba(0, 255, 204, 0.3), inset 0 0 30px rgba(0, 0, 0, 0.3)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 4,
          boxShadow: '0 0 10px rgba(0, 255, 204, 0.3)',
          '&:hover': {
            boxShadow: '0 0 20px rgba(0, 255, 204, 0.6)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '& fieldset': {
              borderColor: 'rgba(0, 255, 204, 0.3)',
              boxShadow: '0 0 5px rgba(0, 255, 204, 0.1)',
            },
            '&:hover fieldset': {
              borderColor: 'rgba(0, 255, 204, 0.6)',
              boxShadow: '0 0 10px rgba(0, 255, 204, 0.3)',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#00ffcc',
              boxShadow: '0 0 15px rgba(0, 255, 204, 0.5)',
            },
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid rgba(0, 255, 204, 0.2)',
        },
        head: {
          backgroundColor: 'rgba(0, 255, 204, 0.1)',
          fontWeight: 600,
          textShadow: '0 0 5px #00ffcc',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          boxShadow: '0 0 10px currentColor',
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: 'all 0.3s ease',
          '&:hover': {
            backgroundColor: 'rgba(0, 255, 204, 0.2)',
            boxShadow: '0 0 15px rgba(0, 255, 204, 0.5)',
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        outlined: {
          '& fieldset': {
            borderColor: 'rgba(0, 255, 204, 0.3)',
          },
          '&:hover fieldset': {
            borderColor: 'rgba(0, 255, 204, 0.6)',
          },
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: 'rgba(0, 255, 204, 0.2)',
          },
          '&.Mui-selected': {
            backgroundColor: 'rgba(0, 255, 204, 0.3)',
            '&:hover': {
              backgroundColor: 'rgba(0, 255, 204, 0.4)',
            },
          },
        },
      },
    },
  },
});