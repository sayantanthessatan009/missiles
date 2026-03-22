import { useState, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { Box, Typography, Card, Chip, CircularProgress } from '@mui/material';
import api from '../../services/api';
import { Asset, IntelligenceReport } from '../../types';
import { useSocket } from '../../contexts/SocketContext';

const mapContainerStyle = {
  width: '100%',
  height: 'calc(100vh - 140px)',
};

const center = {
  lat: 20.0,
  lng: 72.0,
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: false,
  styles: [
    { elementType: 'geometry', stylers: [{ color: '#0a1929' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#0a1929' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#8a8a8a' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#132f4c' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1e3a5f' }] },
    { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#0d2840' }] },
  ],
};

export default function IntelMap() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [intelligence, setIntelligence] = useState<IntelligenceReport[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [selectedIntel, setSelectedIntel] = useState<IntelligenceReport | null>(null);
  const [loading, setLoading] = useState(true);
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
  });
  const { socket } = useSocket();

  useEffect(() => {
    fetchData();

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

  const fetchData = async () => {
    try {
      const [assetsRes, intelRes] = await Promise.all([
        api.get('/assets'),
        api.get('/intelligence'),
      ]);
      setAssets(assetsRes.data.assets || []);
      setIntelligence(intelRes.data.reports || []);
    } catch (error) {
      console.error('Failed to fetch map data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAssetIcon = (type: string) => {
    return {
      path: google.maps.SymbolPath.CIRCLE,
      scale: type === 'aircraft' ? 8 : type === 'ship' ? 10 : 6,
      fillColor: type === 'ship' ? '#7c4dff' : '#00d4aa',
      fillOpacity: 1,
      strokeColor: '#ffffff',
      strokeWeight: 2,
    };
  };

  if (!isLoaded || loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress sx={{ color: '#00d4aa' }} />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: 600 }}>
        Strategic Map
      </Typography>

      <Card sx={{ bgcolor: '#0a1929', p: 0, overflow: 'hidden' }}>
        <GoogleMap mapContainerStyle={mapContainerStyle} center={center} zoom={5} options={mapOptions}>
          {/* Asset Markers */}
          {assets.map((asset) => (
            <Marker
              key={asset.asset_id}
              position={{ lat: Number(asset.lat), lng: Number(asset.lng) }}
              icon={getAssetIcon(asset.asset_type)}
              onClick={() => setSelectedAsset(asset)}
            />
          ))}

          {/* Intelligence Report Markers */}
          {intelligence
            .filter((intel) => intel.location_lat && intel.location_lng)
            .map((intel) => (
              <Marker
                key={intel.id}
                position={{ lat: Number(intel.location_lat), lng: Number(intel.location_lng) }}
                onClick={() => setSelectedIntel(intel)}
              />
            ))}

          {/* Asset Info Window */}
          {selectedAsset && (
            <InfoWindow
              position={{ lat: Number(selectedAsset.lat), lng: Number(selectedAsset.lng) }}
              onCloseClick={() => setSelectedAsset(null)}
            >
              <Box sx={{ color: '#000' }}>
                <Typography variant="subtitle2">{selectedAsset.name}</Typography>
                <Typography variant="body2">ID: {selectedAsset.asset_id}</Typography>
                <Typography variant="body2">Type: {selectedAsset.asset_type}</Typography>
                <Typography variant="body2">Speed: {selectedAsset.speed || 0} knots</Typography>
                <Typography variant="body2">Heading: {selectedAsset.heading || 0}°</Typography>
              </Box>
            </InfoWindow>
          )}

          {/* Intelligence Info Window */}
          {selectedIntel && (
            <InfoWindow
              position={{ lat: Number(selectedIntel.location_lat), lng: Number(selectedIntel.location_lng) }}
              onCloseClick={() => setSelectedIntel(null)}
            >
              <Box sx={{ color: '#000', maxWidth: 200 }}>
                <Typography variant="subtitle2">{selectedIntel.title}</Typography>
                <Chip
                  label={selectedIntel.threat_level}
                  size="small"
                  color={selectedIntel.threat_level === 'critical' ? 'error' : 'warning'}
                  sx={{ my: 1 }}
                />
                <Typography variant="body2">{selectedIntel.description?.substring(0, 100)}</Typography>
              </Box>
            </InfoWindow>
          )}
        </GoogleMap>
      </Card>

      <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
        <Chip label={`${assets.length} Assets`} color="primary" />
        <Chip label={`${intelligence.filter((i) => i.location_lat).length} Intel Points`} color="secondary" />
      </Box>
    </Box>
  );
}