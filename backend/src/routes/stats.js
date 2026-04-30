const express = require("express");
const router = express.Router();
const { runQuery } = require("../db");

// GET /api/stats — conteos generales de nodos y relaciones
router.get("/", async (_, res) => {
  try {
    const [nodes, rels] = await Promise.all([
      runQuery(`
        MATCH (n)
        RETURN labels(n)[0] AS label, count(n) AS total
        ORDER BY total DESC
      `),
      runQuery(`
        MATCH ()-[r]->()
        RETURN type(r) AS tipo, count(r) AS total
        ORDER BY total DESC
      `),
    ]);
    res.json({ nodos: nodes, relaciones: rels });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/stats/datasci — algoritmo de ciencia de datos: Score de Influencia
router.get("/datasci", async (_, res) => {
  try {
    const rows = await runQuery(`
      MATCH (u:User)
      OPTIONAL MATCH (u)<-[:FOLLOWS]-(f:User)
      OPTIONAL MATCH (u)-[:POSTED]->(p:Post)<-[:LIKED_POST]-(l:User)
      OPTIONAL MATCH (u)-[:MEMBER_OF]->(g:Group)
      OPTIONAL MATCH (u)-[:POSTED]->(pp:Post)
      WITH u,
           count(DISTINCT f)  AS seguidores,
           count(DISTINCT l)  AS likesRecibidos,
           count(DISTINCT pp) AS posts,
           count(DISTINCT g)  AS grupos
      WITH u, seguidores, likesRecibidos, posts, grupos,
           toFloat(seguidores * 3 + likesRecibidos * 2 + posts * 1.5 + grupos * 0.5) AS influenceScore
      RETURN u.username   AS usuario,
             u.isVerified AS verificado,
             seguidores, likesRecibidos, posts, grupos,
             round(influenceScore) AS influenceScore
      ORDER BY influenceScore DESC
      LIMIT 20
    `);
    res.json({ nombre: "Influence Score (Data Science)", filas: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/stats/communities — detección de comunidades por interés
router.get("/communities", async (_, res) => {
  try {
    const rows = await runQuery(`
      MATCH (u:User)
      UNWIND u.interests AS interes
      WITH interes, collect(u.username)[0..5] AS ejemplos, count(u) AS miembros
      RETURN interes AS comunidad, miembros, ejemplos
      ORDER BY miembros DESC
      LIMIT 15
    `);
    res.json({ nombre: "Comunidades por Interés", filas: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
