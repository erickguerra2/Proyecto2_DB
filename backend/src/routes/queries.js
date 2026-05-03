const express = require("express");
const router = express.Router();
const { runQuery } = require("../db");

// 6 consultas Cypher — 2 por integrante
// Diego (23525): q1, q2
// Erick (23208): q3, q4
// Ihan  (23108): q5, q6

const QUERIES = {
  q1: {
    nombre: "Top 10 usuarios con más seguidores",
    autor: "Diego Patzán - 23525",
    descripcion: "Muestra los 10 usuarios con mayor followersCount. Usa ORDER BY + LIMIT.",
    cypher: `
      MATCH (u:User)
      RETURN u.username AS usuario, u.followersCount AS seguidores,
             u.isVerified AS verificado, u.bio AS bio
      ORDER BY seguidores DESC LIMIT 10`,
    params: {},
  },
  q2: {
    nombre: "Hashtags más usados en posts",
    autor: "Diego Patzán - 23525",
    descripcion: "Cuenta cuántos posts usan cada hashtag. Agregación COUNT con GROUP BY implícito.",
    cypher: `
      MATCH (p:Post)-[:TAGGED_WITH]->(h:Hashtag)
      RETURN h.name AS hashtag, count(p) AS totalPosts, h.isTrending AS trending
      ORDER BY totalPosts DESC LIMIT 15`,
    params: {},
  },
  q3: {
    nombre: "Usuarios que se siguen mutuamente",
    autor: "Erick Guerra - 23208",
    descripcion: "Encuentra pares de usuarios con relación FOLLOWS en ambas direcciones.",
    cypher: `
      MATCH (a:User)-[:FOLLOWS]->(b:User)-[:FOLLOWS]->(a)
      WHERE id(a) < id(b)
      RETURN a.username AS usuario1, b.username AS usuario2,
             a.followersCount AS seguidores1, b.followersCount AS seguidores2
      LIMIT 20`,
    params: {},
  },
  q4: {
    nombre: "Posts con mayor engagement (likes + comentarios)",
    autor: "Erick Guerra - 23208",
    descripcion: "Calcula engagement combinando likes y comentarios de cada post.",
    cypher: `
      MATCH (p:Post)
      OPTIONAL MATCH (p)<-[:LIKED_POST]-(lu:User)
      OPTIONAL MATCH (p)<-[:COMMENTED_ON]-(cu:User)
      WITH p, count(DISTINCT lu) AS likes, count(DISTINCT cu) AS comentarios
      RETURN p.postId AS postId,
             substring(p.content, 0, 60) AS preview,
             p.mediaType AS tipo,
             likes, comentarios,
             likes + comentarios AS engagement
      ORDER BY engagement DESC LIMIT 10`,
    params: {},
  },
  q5: {
    nombre: "Grupos con más posts activos",
    autor: "Ihan Marroquín - 23108",
    descripcion: "Cuenta cuántos posts pertenecen a cada grupo. Agrega rating promedio.",
    cypher: `
      MATCH (p:Post)-[:BELONGS_TO]->(g:Group)
      RETURN g.name AS grupo, count(p) AS totalPosts,
             g.memberCount AS miembros, g.rating AS rating, g.isPrivate AS privado
      ORDER BY totalPosts DESC LIMIT 10`,
    params: {},
  },
  q6: {
    nombre: "Recomendación de usuarios por intereses comunes",
    autor: "Ihan Marroquín - 23108",
    descripcion: "Recomienda usuarios que comparten intereses con el usuario buscado.",
    cypher: `
      MATCH (u:User {username: $username})
      MATCH (other:User)
      WHERE other.userId <> u.userId
        AND NOT (u)-[:FOLLOWS]->(other)
      WITH u, other,
           [x IN u.interests WHERE x IN other.interests] AS comunes
      WHERE size(comunes) > 0
      RETURN other.username AS recomendado, other.bio AS bio,
             comunes AS interesesComunes,
             size(comunes) AS puntuacion
      ORDER BY puntuacion DESC LIMIT 10`,
    params: { username: "" },
    paramFields: [{ key: "username", label: "Username del usuario base", placeholder: "ej. juan_perez123" }],
  },
};

// GET /api/queries — lista de consultas disponibles
router.get("/", (_, res) => {
  const list = Object.entries(QUERIES).map(([id, q]) => ({
    id,
    nombre: q.nombre,
    autor: q.autor,
    descripcion: q.descripcion,
    cypher: q.cypher.trim(),
    paramFields: q.paramFields || [],
  }));
  res.json(list);
});

// GET /api/queries/:id — ejecutar consulta con params opcionales
router.get("/:id", async (req, res) => {
  try {
    const q = QUERIES[req.params.id];
    if (!q) return res.status(404).json({ error: "Consulta no encontrada" });
    const params = { ...q.params, ...req.query };
    const rows = await runQuery(q.cypher, params);
    res.json({ nombre: q.nombre, autor: q.autor, filas: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
