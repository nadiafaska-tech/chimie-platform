const express = require('express');
const { body, validationResult } = require('express-validator');
const { db } = require('../db/pool');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/comments?resource_type=X&resource_id=Y&page=1
router.get('/', (req, res) => {
  const { resource_type, resource_id, page = 1 } = req.query;
  if (!resource_type || !resource_id) {
    return res.status(400).json({ message: 'resource_type et resource_id requis' });
  }
  const limit = 10;
  const offset = (parseInt(page) - 1) * limit;

  const comments = db.prepare(`
    SELECT c.id, c.content, c.created_at, u.name AS author
    FROM comments c JOIN users u ON c.user_id = u.id
    WHERE c.resource_type = ? AND c.resource_id = ?
    ORDER BY c.created_at DESC LIMIT ? OFFSET ?
  `).all(resource_type, resource_id, limit, offset);

  const { total } = db.prepare(
    'SELECT COUNT(*) as total FROM comments WHERE resource_type=? AND resource_id=?'
  ).get(resource_type, resource_id);

  res.json({ comments, total, page: parseInt(page), limit });
});

// POST /api/comments
router.post('/', authMiddleware, [
  body('resource_type').notEmpty(),
  body('resource_id').notEmpty(),
  body('content').trim().isLength({ min: 1, max: 1000 })
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { resource_type, resource_id, content } = req.body;
  try {
    const info = db.prepare(
      'INSERT INTO comments (user_id, resource_type, resource_id, content) VALUES (?, ?, ?, ?)'
    ).run(req.user.id, resource_type, resource_id, content);

    const comment = db.prepare('SELECT id, content, created_at FROM comments WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ ...comment, author: req.user.name });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// DELETE /api/comments/:id
router.delete('/:id', authMiddleware, (req, res) => {
  const comment = db.prepare('SELECT user_id FROM comments WHERE id = ?').get(req.params.id);
  if (!comment) return res.status(404).json({ message: 'Commentaire introuvable' });
  if (req.user.role !== 'admin' && comment.user_id !== req.user.id) {
    return res.status(403).json({ message: 'Non autorisé' });
  }
  db.prepare('DELETE FROM comments WHERE id = ?').run(req.params.id);
  res.json({ message: 'Commentaire supprimé' });
});

module.exports = router;
