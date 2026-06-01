const express = require('express');
const { db } = require('../db/pool');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/', authMiddleware, adminMiddleware, (req, res) => {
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
      GROUP BY u.id ORDER BY last_activity DESC
    `).all();

    const topResources = db.prepare(`
      SELECT resource_type, resource_id, COUNT(*) AS visits,
        ROUND(AVG(CASE WHEN score IS NOT NULL THEN score END), 1) AS avg_score
      FROM progress GROUP BY resource_type, resource_id ORDER BY visits DESC LIMIT 8
    `).all();

    const globalStats = db.prepare(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role='student') AS total_students,
        (SELECT COUNT(*) FROM progress) AS total_visits,
        (SELECT COUNT(*) FROM progress WHERE completed=1) AS total_completed,
        (SELECT COUNT(*) FROM comments) AS total_comments,
        (SELECT ROUND(AVG(score),1) FROM progress WHERE score IS NOT NULL) AS global_avg_score
    `).get();

    const scoresByType = db.prepare(`
      SELECT resource_type,
        ROUND(AVG(CASE WHEN score IS NOT NULL THEN score END), 1) AS avg_score,
        COUNT(*) AS count
      FROM progress GROUP BY resource_type
    `).all();

    const recentActivity = db.prepare(`
      SELECT u.name, p.resource_type, p.resource_id, p.score, p.visited_at
      FROM progress p JOIN users u ON p.user_id = u.id
      ORDER BY p.visited_at DESC LIMIT 15
    `).all();

    res.json({ students, topResources, globalStats, scoresByType, recentActivity });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
});

module.exports = router;
