import { Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import Layout from './components/Layout/Layout';
import Login from './components/Auth/Login';
import Dashboard from './components/Dashboard/DashboardView';
import IntelligenceList from './components/Intelligence/IntelList';
import AssetList from './components/Assets/AssetList';
import AlertPanel from './components/Alerts/AlertPanel';
import IntelMap from './components/Map/IntelMap';
import ProtectedRoute from './components/Auth/ProtectedRoute';

function App() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#0a1929' }}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <Layout>
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/intelligence" element={<IntelligenceList />} />
                  <Route path="/assets" element={<AssetList />} />
                  <Route path="/alerts" element={<AlertPanel />} />
                  <Route path="/map" element={<IntelMap />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Box>
  );
}

export default App;