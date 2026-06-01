const express = require('express');
const { db } = require('../db/pool');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// POST /api/progress
router.post('/', authMiddleware, (req, res) => {
  const { resource_type, resource_id, score, completed } = req.body;
  if (!resource_type || !resource_id) {
    return res.status(400).json({ message: 'resource_type et resource_id sont requis' });
  }
  try {
    db.prepare(`
      INSERT INTO progress (user_id, resource_type, resource_id, score, completed, visited_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(user_id, resource_type, resource_id) DO UPDATE SET
        score = COALESCE(excluded.score, progress.score),
        completed = COALESCE(excluded.completed, progress.completed),
        visited_at = datetime('now')
    `).run(req.user.id, resource_type, resource_id, score ?? null, completed ? 1 : 0);

    const row = db.prepare('SELECT * FROM progress WHERE user_id=? AND resource_type=? AND resource_id=?')
      .get(req.user.id, resource_type, resource_id);
    res.json(row);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
});

// GET /api/progress/me
router.get('/me', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM progress WHERE user_id = ? ORDER BY visited_at DESC').all(req.user.id);
  res.json(rows);
});

// GET /api/progress/stats (admin)
router.get('/stats', authMiddleware, adminMiddleware, (req, res) => {
  try {
    const students = db.prepare(`
      SELECT u.id, u.name, u.email, u.created_at,
        COUNT(DISTINCT p.id) AS resources_visited,
        COUNT(DISTINCT CASE WHEN p.completed=1 THEN p.id END) AS resources_completed,
        ROUND(AVG(CASE WHEN p.score IS NOT NULL THEN p.score END), 1) AS avg_score,
        MAX(p.visited_at) AS last_activity
      FROM users u
      LEFT JOIN progress p ON u.id = p.user_id
      WHERE u.role = 'student'
      GROUP BY u.id
      ORDER BY last_activity DESC
    `).all();

    const topResources = db.prepare(`
      SELECT resource_type, resource_id, COUNT(*) AS visits
      FROM progress GROUP BY resource_type, resource_id
      ORDER BY visits DESC LIMIT 10
    `).all();

    const globalStats = db.prepare(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='student') AS total_students,
        (SELECT COUNT(*) FROM progress) AS total_visits,
        (SELECT ROUND(AVG(score),1) FROM progress WHERE score IS NOT NULL) AS global_avg_score
    `).get();

    res.json({ students, topResources, globalStats });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
});

module.exports = router;
