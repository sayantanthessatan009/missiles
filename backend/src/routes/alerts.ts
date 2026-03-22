import { Router, Response } from 'express';
import { getSupabase } from '../config/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Get all alerts
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { acknowledged, severity, limit = 50 } = req.query;

    let query = getSupabase()
      .from('alerts')
      .select('*');

    if (acknowledged !== undefined) {
      query = query.eq('acknowledged', acknowledged === 'true');
    }
    if (severity) query = query.eq('severity', severity);

    query = query
      .order('created_at', { ascending: false })
      .limit(Number(limit));

    const { data, error } = await query;

    if (error) throw error;

    res.json({ alerts: data || [] });
  } catch (error) {
    console.error('Get alerts error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Acknowledge alert
router.put('/:id/acknowledge', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { data, error } = await getSupabase()
      .from('alerts')
      .update({ acknowledged: true, acknowledged_by: req.user?.id })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: 'Alert not found' });
    }

    res.json({ alert: data });
  } catch (error) {
    console.error('Acknowledge alert error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create alert (internal use)
router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { alert_type, severity, message } = req.body;

    if (!alert_type || !severity || !message) {
      return res.status(400).json({ error: 'alert_type, severity, and message are required' });
    }

    const { data, error } = await getSupabase()
      .from('alerts')
      .insert({ alert_type, severity, message })
      .select()
      .single();

    if (error) throw error;

    const alert = data;

    // Emit socket event
    const io = req.app.get('io');
    io?.emit('alert:new', alert);

    res.status(201).json({ alert });
  } catch (error) {
    console.error('Create alert error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete alert
router.delete('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    // Check if alert exists first
    const { data: existing, error: checkError } = await getSupabase()
      .from('alerts')
      .select('id')
      .eq('id', req.params.id)
      .limit(1);

    if (checkError) throw checkError;

    if (!existing || existing.length === 0) {
      return res.status(404).json({ error: 'Alert not found' });
    }

    const { error } = await getSupabase()
      .from('alerts')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ success: true });
  } catch (error) {
    console.error('Delete alert error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;