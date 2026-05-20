// pages/api/study-session.js
import { getDatabase } from '../../lib/database';

export default function handler(req, res) {
  const db = getDatabase();
  const { method, body, query } = req;

  try {
    switch (method) {
      case 'POST':
        // Create a new study session with selected subjects
        const { subjectIds } = body;

        if (!subjectIds || !Array.isArray(subjectIds) || subjectIds.length === 0) {
          return res.status(400).json({ error: 'subjectIds array is required' });
        }

        // Get cards due for review from selected subjects
        const today = new Date().toISOString().split('T')[0];
        const placeholders = subjectIds.map(() => '?').join(',');
        const cards = db.prepare(
          `SELECT * FROM cards 
           WHERE subject_id IN (${placeholders}) AND next_review_date <= ?
           ORDER BY next_review_date ASC, repetitions ASC`
        ).all(...subjectIds, today);

        // Store current session info in user
        if (cards.length > 0) {
          db.prepare('UPDATE users SET current_card_id = ? WHERE id = 1').run(cards[0].id);
        }

        res.status(200).json({
          sessionCards: cards,
          totalCards: cards.length,
          subjectsCount: subjectIds.length
        });
        break;

      case 'GET':
        // Get current session cards
        const user = db.prepare('SELECT current_card_id FROM users WHERE id = 1').get();
        if (!user?.current_card_id) {
          return res.status(200).json({ sessionCards: [] });
        }

        // Get all cards (simplified - in real app, would track session state)
        const today_get = new Date().toISOString().split('T')[0];
        const sessionCards = db.prepare(
          `SELECT * FROM cards WHERE next_review_date <= ? ORDER BY next_review_date ASC`
        ).all(today_get);

        res.status(200).json({ sessionCards });
        break;

      default:
        res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('API error:', error);
    res.status(500).json({ error: error.message });
  }
}
