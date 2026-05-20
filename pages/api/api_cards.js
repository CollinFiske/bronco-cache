// pages/api/cards.js
import { getDatabase } from '../../database';

export default function handler(req, res) {
  const db = getDatabase();
  const { method, query, body } = req;
  const { id, subject_id } = query;

  try {
    switch (method) {
      case 'GET':
        if (id) {
          // Get single card
          const card = db.prepare('SELECT * FROM cards WHERE id = ?').get(id);
          if (!card) return res.status(404).json({ error: 'Card not found' });
          res.status(200).json(card);
        } else if (subject_id) {
          // Get cards by subject
          const cards = db.prepare('SELECT * FROM cards WHERE subject_id = ? ORDER BY created_at DESC').all(subject_id);
          res.status(200).json(cards);
        } else {
          // Get all cards due for review
          const today = new Date().toISOString().split('T')[0];
          const cards = db.prepare('SELECT * FROM cards WHERE next_review_date <= ? ORDER BY next_review_date ASC').all(today);
          res.status(200).json(cards);
        }
        break;

      case 'POST':
        // Create new card
        const { subject_id: sid, question, answer, question_image, answer_image } = body;
        if (!sid || !question || !answer) {
          return res.status(400).json({ error: 'subject_id, question, and answer are required' });
        }
        const result = db.prepare(
          `INSERT INTO cards (subject_id, question, answer, question_image, answer_image) 
           VALUES (?, ?, ?, ?, ?)`
        ).run(sid, question, answer, question_image || null, answer_image || null);
        res.status(201).json({
          id: result.lastInsertRowid,
          subject_id: sid,
          question,
          answer,
          question_image: question_image || null,
          answer_image: answer_image || null,
          ease_factor: 2.5,
          interval_days: 1,
          repetitions: 0,
          created_at: new Date().toISOString()
        });
        break;

      case 'PUT':
        // Update card
        if (!id) return res.status(400).json({ error: 'Card ID is required' });
        const { question: q, answer: a, question_image: qi, answer_image: ai } = body;
        db.prepare(
          'UPDATE cards SET question = ?, answer = ?, question_image = ?, answer_image = ? WHERE id = ?'
        ).run(q || '', a || '', qi || null, ai || null, id);
        res.status(200).json({ id, question: q, answer: a });
        break;

      case 'DELETE':
        // Delete card
        if (!id) return res.status(400).json({ error: 'Card ID is required' });
        db.prepare('DELETE FROM cards WHERE id = ?').run(id);
        res.status(200).json({ success: true });
        break;

      default:
        res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('API error:', error);
    res.status(500).json({ error: error.message });
  }
}
