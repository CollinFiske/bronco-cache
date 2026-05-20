// pages/api/study-review.js
import { getDatabase } from '../../lib/database';

// SM-2 algorithm for spaced repetition
function calculateNextReview(ease, interval, quality) {
  let newEase = ease + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02);
  if (newEase < 1.3) newEase = 1.3;

  let newInterval;
  if (quality < 3) {
    newInterval = 1;
  } else if (interval === 1) {
    newInterval = 3;
  } else {
    newInterval = Math.round(interval * newEase);
  }

  return { newEase, newInterval };
}

export default function handler(req, res) {
  const db = getDatabase();

  try {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const { cardId, quality } = req.body;

    if (!cardId || quality === undefined) {
      return res.status(400).json({ error: 'cardId and quality are required' });
    }

    if (quality < 1 || quality > 4) {
      return res.status(400).json({ error: 'quality must be between 1 and 4' });
    }

    // Get current card
    const card = db.prepare('SELECT * FROM cards WHERE id = ?').get(cardId);
    if (!card) return res.status(404).json({ error: 'Card not found' });

    // Calculate next review date using SM-2
    const { newEase, newInterval } = calculateNextReview(
      card.ease_factor,
      card.interval_days,
      quality
    );

    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + newInterval);
    const nextReviewDateStr = nextReviewDate.toISOString().split('T')[0];

    // Update card
    db.prepare(
      `UPDATE cards 
       SET ease_factor = ?, interval_days = ?, next_review_date = ?, repetitions = repetitions + 1
       WHERE id = ?`
    ).run(newEase, newInterval, nextReviewDateStr, cardId);

    // Update daily stats
    const today = new Date().toISOString().split('T')[0];
    const existing = db.prepare('SELECT cards_studied FROM dates WHERE day = ?').get(today);
    
    if (existing) {
      db.prepare('UPDATE dates SET cards_studied = cards_studied + 1 WHERE day = ?').run(today);
    } else {
      db.prepare('INSERT INTO dates (day, cards_studied) VALUES (?, 1)').run(today);
    }

    res.status(200).json({
      success: true,
      nextEaseFactor: newEase,
      nextInterval: newInterval,
      nextReviewDate: nextReviewDateStr
    });
  } catch (error) {
    console.error('API error:', error);
    res.status(500).json({ error: error.message });
  }
}
