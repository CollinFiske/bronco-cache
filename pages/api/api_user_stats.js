// pages/api/user-stats.js
import { getDatabase } from '../../lib/database';

export default function handler(req, res) {
  const db = getDatabase();

  try {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    // Get cards studied today
    const today = new Date().toISOString().split('T')[0];
    const todayStats = db.prepare('SELECT cards_studied FROM dates WHERE day = ?').get(today);
    const cardsStudiedToday = todayStats ? todayStats.cards_studied : 0;

    // Get last study time
    const lastStudy = db.prepare(
      'SELECT day FROM dates WHERE cards_studied > 0 ORDER BY day DESC LIMIT 1'
    ).get();
    const lastStudyTime = lastStudy ? lastStudy.day : null;

    // Get user current card
    const user = db.prepare('SELECT current_card_id FROM users LIMIT 1').get();

    res.status(200).json({
      cardsStudiedToday,
      lastStudyTime,
      currentCardId: user?.current_card_id || null
    });
  } catch (error) {
    console.error('API error:', error);
    res.status(500).json({ error: error.message });
  }
}
