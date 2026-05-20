// pages/api/subjects.js
import { getDatabase } from '../../lib/database';

export default function handler(req, res) {
  const db = getDatabase();
  const { method, query, body } = req;
  const { id } = query;

  try {
    switch (method) {
      case 'GET':
        if (id) {
          // Get single subject with card count
          const subject = db.prepare('SELECT * FROM subjects WHERE id = ?').get(id);
          if (!subject) return res.status(404).json({ error: 'Subject not found' });
          
          const cardCount = db.prepare('SELECT COUNT(*) as count FROM cards WHERE subject_id = ?').get(id);
          res.status(200).json({ ...subject, cardCount: cardCount.count });
        } else {
          // Get all subjects
          const subjects = db.prepare('SELECT * FROM subjects ORDER BY name ASC').all();
          res.status(200).json(subjects);
        }
        break;

      case 'POST':
        // Create new subject
        const { name, description } = body;
        if (!name || name.trim().length === 0) {
          return res.status(400).json({ error: 'Subject name is required' });
        }
        const result = db.prepare('INSERT INTO subjects (name, description) VALUES (?, ?)').run(name.trim(), description || null);
        res.status(201).json({
          id: result.lastInsertRowid,
          name,
          description: description || null,
          created_at: new Date().toISOString()
        });
        break;

      case 'PUT':
        // Update subject
        if (!id) return res.status(400).json({ error: 'Subject ID is required' });
        const { name: newName, description: newDesc } = body;
        db.prepare('UPDATE subjects SET name = ?, description = ? WHERE id = ?').run(newName || '', newDesc || null, id);
        res.status(200).json({ id, name: newName, description: newDesc });
        break;

      case 'DELETE':
        // Delete subject
        if (!id) return res.status(400).json({ error: 'Subject ID is required' });
        // Check for cards
        const cardCount = db.prepare('SELECT COUNT(*) as count FROM cards WHERE subject_id = ?').get(id);
        if (cardCount.count > 0) {
          return res.status(400).json({ error: 'Cannot delete subject with existing cards' });
        }
        db.prepare('DELETE FROM subjects WHERE id = ?').run(id);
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
