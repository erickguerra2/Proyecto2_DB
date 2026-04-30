const express = require("express");
const router = express.Router();
const multer = require("multer");
const { parse } = require("csv-parse/sync");
const { runQuery } = require("../db");

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const LOADERS = {
  User: (rows) => ({
    cypher: `
      UNWIND $rows AS r
      MERGE (n:User {userId: r.userId})
      SET n.username       = r.username,
          n.email          = r.email,
          n.birthDate      = date(r.birthDate),
          n.isVerified     = (r.isVerified = 'True' OR r.isVerified = 'true'),
          n.followersCount = toInteger(r.followersCount),
          n.interests      = CASE WHEN r.interests <> '' THEN split(r.interests,'|') ELSE [] END,
          n.bio            = coalesce(r.bio, '')
      RETURN count(n) AS creados`,
    rows,
  }),
  Post: (rows) => ({
    cypher: `
      UNWIND $rows AS r
      MERGE (p:Post {postId: r.postId})
      SET p.content    = r.content,
          p.mediaType  = r.mediaType,
          p.createdAt  = date(r.createdAt),
          p.likesCount = toInteger(r.likesCount),
          p.isPublic   = (r.isPublic = 'True' OR r.isPublic = 'true'),
          p.tags       = CASE WHEN r.tags <> '' THEN split(r.tags,'|') ELSE [] END,
          p.viewCount  = toFloat(r.viewCount)
      RETURN count(p) AS creados`,
    rows,
  }),
  Comment: (rows) => ({
    cypher: `
      UNWIND $rows AS r
      MERGE (c:Comment {commentId: r.commentId})
      SET c.text       = r.text,
          c.createdAt  = date(r.createdAt),
          c.likesCount = toInteger(r.likesCount),
          c.isEdited   = (r.isEdited = 'True' OR r.isEdited = 'true'),
          c.mentions   = CASE WHEN r.mentions <> '' THEN split(r.mentions,'|') ELSE [] END
      RETURN count(c) AS creados`,
    rows,
  }),
  Hashtag: (rows) => ({
    cypher: `
      UNWIND $rows AS r
      MERGE (h:Hashtag {tagId: r.tagId})
      SET h.name          = r.name,
          h.postCount     = toInteger(r.postCount),
          h.createdAt     = date(r.createdAt),
          h.isTrending    = (r.isTrending = 'True' OR r.isTrending = 'true'),
          h.relatedTopics = CASE WHEN r.relatedTopics <> '' THEN split(r.relatedTopics,'|') ELSE [] END
      RETURN count(h) AS creados`,
    rows,
  }),
  Group: (rows) => ({
    cypher: `
      UNWIND $rows AS r
      MERGE (g:Group {groupId: r.groupId})
      SET g.name        = r.name,
          g.description = r.description,
          g.createdAt   = date(r.createdAt),
          g.memberCount = toInteger(r.memberCount),
          g.isPrivate   = (r.isPrivate = 'True' OR r.isPrivate = 'true'),
          g.topics      = CASE WHEN r.topics <> '' THEN split(r.topics,'|') ELSE [] END,
          g.rating      = toFloat(r.rating)
      RETURN count(g) AS creados`,
    rows,
  }),
};

// POST /api/csv/upload — cargar CSV de nodos
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No se recibió archivo" });
    const { nodeType } = req.body;
    const loader = LOADERS[nodeType];
    if (!loader) return res.status(400).json({ error: `Tipo de nodo desconocido: ${nodeType}` });

    const rows = parse(req.file.buffer.toString("utf-8"), {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    if (!rows.length) return res.status(400).json({ error: "CSV vacío" });

    const { cypher, rows: processedRows } = loader(rows);
    const BATCH = 500;
    let total = 0;
    for (let i = 0; i < processedRows.length; i += BATCH) {
      const result = await runQuery(cypher, { rows: processedRows.slice(i, i + BATCH) });
      total += result[0]?.creados ?? 0;
    }
    res.json({ mensaje: `${total} nodos de tipo ${nodeType} cargados`, total });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
