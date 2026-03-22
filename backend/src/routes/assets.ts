import { Router, Response } from 'express';
import { getSupabase } from '../config/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Get all assets
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { type, status, limit = 100 } = req.query;

    let query = getSupabase()
      .from('assets')
      .select('*');

    if (type) query = query.eq('asset_type', type);
    if (status) query = query.eq('status', status);

    query = query
      .order('last_update', { ascending: false })
      .limit(Number(limit));

    const { data, error } = await query;

    if (error) throw error;

    res.json({ assets: data || [] });
  } catch (error) {
    console.error('Get assets error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single asset
router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { data, error } = await getSupabase()
      .from('assets')
      .select('*')
      .eq('id', req.params.id)
      .limit(1);

    if (error) throw error;

    // If not found by id, try by asset_id
    if (!data || data.length === 0) {
      const { data: assetById, error: errorById } = await getSupabase()
        .from('assets')
        .select('*')
        .eq('asset_id', req.params.id)
        .limit(1);

      if (errorById) throw errorById;

      if (!assetById || assetById.length === 0) {
        return res.status(404).json({ error: 'Asset not found' });
      }

      return res.json({ asset: assetById[0] });
    }

    res.json({ asset: data[0] });
  } catch (error) {
    console.error('Get asset error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update asset position (called by external systems)
router.post('/update', async (req: AuthRequest, res: Response) => {
  try {
    const { asset_id, lat, lng, speed, heading, status } = req.body;

    if (!asset_id || lat === undefined || lng === undefined) {
      return res.status(400).json({ error: 'asset_id, lat, and lng are required' });
    }

    // Try to update first, then insert if not found (upsert)
    const { data, error } = await getSupabase()
      .from('assets')
      .upsert({
        asset_id,
        lat,
        lng,
        speed,
        heading,
        status: status || 'active',
        last_update: new Date().toISOString()
      }, { onConflict: 'asset_id' })
      .select()
      .single();

    if (error) throw error;

    const asset = data;

    // Emit socket event for real-time updates
    const io = req.app.get('io');
    io?.emit('asset:update', asset);

    res.json({ asset });
  } catch (error) {
    console.error('Update asset error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new asset
router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { asset_id, asset_type, name, lat, lng, status = 'active' } = req.body;

    if (!asset_id || !asset_type || !name) {
      return res.status(400).json({ error: 'asset_id, asset_type, and name are required' });
    }

    const { data, error } = await getSupabase()
      .from('assets')
      .insert({
        asset_id,
        asset_type,
        name,
        lat,
        lng,
        status
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(400).json({ error: 'Asset ID already exists' });
      }
      throw error;
    }

    res.status(201).json({ asset: data });
  } catch (error: any) {
    console.error('Create asset error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;