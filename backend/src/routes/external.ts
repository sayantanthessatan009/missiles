import { Router, Response, Request } from 'express';
import { getSupabase } from '../config/database';
import { authenticateToken } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// AIS Ship Data - simulates receiving AIS data from external sources
router.get('/ais', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { region } = req.query;

    let query = getSupabase()
      .from('assets')
      .select('*')
      .eq('asset_type', 'ship');

    if (region) query = query.eq('region', region as string);

    const { data, error } = await query;

    if (error) throw error;

    // Simulate AIS data if no ships in DB
    if (!data || data.length === 0) {
      const mockShips = [
        { mmsi: '123456789', name: 'INS Vikramaditya', lat: 18.9217, lng: 72.7822, speed: 12.5, heading: 180, destination: 'Mumbai' },
        { mmsi: '234567890', name: 'INS Kolkata', lat: 19.1163, lng: 72.8111, speed: 8.2, heading: 270, destination: 'Karwar' },
        { mmsi: '345678901', name: 'MT Ocean Ranger', lat: 15.4523, lng: 73.3378, speed: 6.8, heading: 90, destination: 'Goa' },
      ];
      return res.json({ ais_data: mockShips, source: 'simulated' });
    }

    res.json({ ais_data: data, source: 'database' });
  } catch (error) {
    console.error('AIS data error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Radar Contacts - simulates radar data
router.get('/radar', authenticateToken, async (req: Request, res: Response) => {
  try {
    // Generate mock radar contacts for demonstration
    const mockContacts = [
      { track_id: 'RDR-001', type: 'aircraft', lat: 20.2536, lng: 72.8547, altitude: 15000, speed: 450, heading: 270 },
      { track_id: 'RDR-002', type: 'ship', lat: 19.5536, lng: 72.9547, altitude: 0, speed: 15, heading: 45 },
      { track_id: 'RDR-003', type: 'aircraft', lat: 18.6536, lng: 73.2547, altitude: 25000, speed: 520, heading: 90 },
    ];

    res.json({ radar_contacts: mockContacts, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error('Radar data error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Threat Intelligence Feeds
router.get('/threats', authenticateToken, async (req: Request, res: Response) => {
  try {
    // Get active threat reports
    const { data, error } = await getSupabase()
      .from('intelligence_reports')
      .select('*')
      .in('threat_level', ['critical', 'high', 'medium'])
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Mock threat feeds
    const mockThreats = [
      {
        threat_id: 'THR-001',
        category: 'maritime',
        severity: 'high',
        description: 'Suspicious vessel activity detected in Arabian Sea',
        location: { lat: 15.2, lng: 72.8 },
        source: 'Navy Intelligence',
        timestamp: new Date().toISOString()
      },
      {
        threat_id: 'THR-002',
        category: 'aerial',
        severity: 'medium',
        description: 'Unidentified aerial vehicle near strategic location',
        location: { lat: 22.5, lng: 70.2 },
        source: 'Radar Station Alpha',
        timestamp: new Date().toISOString()
      },
      {
        threat_id: 'THR-003',
        category: 'cyber',
        severity: 'high',
        description: 'Cyber threat detected targeting defense network',
        location: null,
        source: 'Cyber Command',
        timestamp: new Date().toISOString()
      }
    ];

    res.json({
      threats: [...mockThreats, ...(data || [])],
      last_updated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Threat data error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Post external data endpoint (for integration with external systems)
router.post('/ingest', async (req: Request, res: Response) => {
  try {
    const { data_type, data } = req.body;

    if (!data_type || !data) {
      return res.status(400).json({ error: 'data_type and data are required' });
    }

    // Handle different data types
    switch (data_type) {
      case 'ais':
        // Process AIS data
        if (Array.isArray(data)) {
          for (const ship of data) {
            await getSupabase()
              .from('assets')
              .upsert({
                asset_id: ship.mmsi || uuidv4(),
                asset_type: 'ship',
                name: ship.name,
                lat: ship.lat,
                lng: ship.lng,
                speed: ship.speed,
                heading: ship.heading,
                status: 'active',
                last_update: new Date().toISOString()
              }, { onConflict: 'asset_id' });
          }
        }
        break;

      case 'radar':
        // Process radar contacts
        if (Array.isArray(data)) {
          for (const contact of data) {
            await getSupabase()
              .from('assets')
              .upsert({
                asset_id: contact.track_id,
                asset_type: contact.type,
                name: contact.track_id,
                lat: contact.lat,
                lng: contact.lng,
                speed: contact.speed,
                heading: contact.heading,
                status: 'active',
                last_update: new Date().toISOString()
              }, { onConflict: 'asset_id' });
          }
        }
        break;

      case 'intel':
        // Process intelligence data
        if (Array.isArray(data)) {
          for (const intel of data) {
            await getSupabase()
              .from('intelligence_reports')
              .insert({
                title: intel.title,
                category: intel.category,
                threat_level: intel.severity,
                description: intel.description,
                source: intel.source,
                location_lat: intel.lat,
                location_lng: intel.lng,
                region: intel.region
              });
          }
        }
        break;

      default:
        return res.status(400).json({ error: 'Unknown data type' });
    }

    res.json({ success: true, processed: Array.isArray(data) ? data.length : 1 });
  } catch (error) {
    console.error('Ingest error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;