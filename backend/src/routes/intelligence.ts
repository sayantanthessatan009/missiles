import { Router, Response } from 'express';
import { getSupabase } from '../config/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Get all intelligence reports
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { status, threat_level, category, region, limit = 50, offset = 0 } = req.query;

    let query = getSupabase()
      .from('intelligence_reports')
      .select('*', { count: 'exact' });

    if (status) query = query.eq('status', status);
    if (threat_level) query = query.eq('threat_level', threat_level);
    if (category) query = query.eq('category', category);
    if (region) query = query.eq('region', region);

    query = query
      .order('created_at', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    const { data, error, count } = await query;

    if (error) throw error;

    res.json({
      reports: data || [],
      total: count || 0
    });
  } catch (error) {
    console.error('Get intelligence error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single intelligence report
router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { data, error } = await getSupabase()
      .from('intelligence_reports')
      .select('*')
      .eq('id', req.params.id)
      .limit(1);

    if (error) throw error;

    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json({ report: data[0] });
  } catch (error) {
    console.error('Get intelligence error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create intelligence report
router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      title,
      category,
      threat_level,
      description,
      source,
      location_lat,
      location_lng,
      region,
      status = 'active'
    } = req.body;

    const { data, error } = await getSupabase()
      .from('intelligence_reports')
      .insert({
        title,
        category,
        threat_level,
        description,
        source,
        location_lat,
        location_lng,
        region,
        status
      })
      .select()
      .single();

    if (error) throw error;

    const report = data;

    // Emit socket event
    const io = req.app.get('io');
    io?.emit('intelligence:new', report);

    res.status(201).json({ report });
  } catch (error) {
    console.error('Create intelligence error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update intelligence report
router.put('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      title,
      category,
      threat_level,
      description,
      source,
      location_lat,
      location_lng,
      region,
      status
    } = req.body;

    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (title !== undefined) updates.title = title;
    if (category !== undefined) updates.category = category;
    if (threat_level !== undefined) updates.threat_level = threat_level;
    if (description !== undefined) updates.description = description;
    if (source !== undefined) updates.source = source;
    if (location_lat !== undefined) updates.location_lat = location_lat;
    if (location_lng !== undefined) updates.location_lng = location_lng;
    if (region !== undefined) updates.region = region;
    if (status !== undefined) updates.status = status;

    const { data, error } = await getSupabase()
      .from('intelligence_reports')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Emit socket event
    const io = req.app.get('io');
    io?.emit('intelligence:update', data);

    res.json({ report: data });
  } catch (error) {
    console.error('Update intelligence error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete intelligence report
router.delete('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { error } = await getSupabase()
      .from('intelligence_reports')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    // Emit socket event
    const io = req.app.get('io');
    io?.emit('intelligence:delete', { id: req.params.id });

    res.json({ success: true });
  } catch (error) {
    console.error('Delete intelligence error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;