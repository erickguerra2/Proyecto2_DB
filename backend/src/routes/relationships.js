const express = require("express");
const router = express.Router();
const { runQuery } = require("../db");

const VALID_TYPES = new Set([
  "FOLLOWS", "POSTED", "LIKED_POST", "COMMENTED_ON", "REPLIED_TO",
  "TAGGED_WITH", "SHARED", "MEMBER_OF", "BELONGS_TO", "BLOCKED",
  "SAVED_POST", "LIKED_COMMENT",
]);

// POST /api/relationships — crear relación con tipo y propiedades
router.post("/", async (req, res) => {
  try {
    const { fromId, toId, type, properties = {} } = req.body;
    if (!VALID_TYPES.has(type)) return res.status(400).json({ error: `Tipo de relación inválido: ${type}` });
    const rows = await runQuery(
      `MATCH (a), (b) WHERE id(a) = $fromId AND id(b) = $toId
       CREATE (a)-[r:\`${type}\` $props]->(b)
       RETURN r, id(a) AS fromId, id(b) AS toId`,
      { fromId: parseInt(fromId), toId: parseInt(toId), props: properties }
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// GET /api/relationships — listar relaciones con filtro opcional de tipo
router.get("/", async (req, res) => {
  try {
    const { type, limit = 50 } = req.query;
    let cypher, params = { lim: parseInt(limit) };
    if (type && VALID_TYPES.has(type)) {
      cypher = `MATCH (a)-[r:\`${type}\`]->(b) RETURN r, a.username AS from, b.username AS to, labels(a) AS fromLabels, labels(b) AS toLabels LIMIT $lim`;
    } else {
      cypher = `MATCH (a)-[r]->(b) RETURN r, a.username AS from, b.username AS to, labels(a) AS fromLabels, labels(b) AS toLabels LIMIT $lim`;
    }
    const rows = await runQuery(cypher, params);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PATCH /api/relationships/bulk/properties — actualizar props en múltiples relaciones
router.patch("/bulk/properties", async (req, res) => {
  try {
    const { type, properties } = req.body;
    if (!VALID_TYPES.has(type)) return res.status(400).json({ error: "Tipo inválido" });
    const rows = await runQuery(
      `MATCH ()-[r:\`${type}\`]->() SET r += $props RETURN count(r) AS actualizados`,
      { props: properties }
    );
    res.json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PATCH /api/relationships/:id/properties — actualizar props en 1 relación
router.patch("/:id/properties", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { properties } = req.body;
    const rows = await runQuery(
      `MATCH ()-[r]->() WHERE id(r) = $id SET r += $props RETURN r`,
      { id, props: properties }
    );
    if (!rows.length) return res.status(404).json({ error: "No encontrada" });
    res.json(rows[0].r);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/relationships/bulk/properties — eliminar props de múltiples relaciones
router.delete("/bulk/properties", async (req, res) => {
  try {
    const { type, propNames } = req.body;
    if (!VALID_TYPES.has(type)) return res.status(400).json({ error: "Tipo inválido" });
    if (!Array.isArray(propNames) || propNames.length === 0) return res.status(400).json({ error: "propNames requerido" });
    const removes = propNames.map((p) => `r.\`${p}\``).join(", ");
    const rows = await runQuery(
      `MATCH ()-[r:\`${type}\`]->() REMOVE ${removes} RETURN count(r) AS modificados`
    );
    res.json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/relationships/bulk — eliminar múltiples relaciones por tipo
router.delete("/bulk", async (req, res) => {
  try {
    const { type, fromLabel, toLabel, limit = 10 } = req.body;
    if (!VALID_TYPES.has(type)) return res.status(400).json({ error: "Tipo inválido" });
    const rows = await runQuery(
      `MATCH ()-[r:\`${type}\`]->()
       WITH r LIMIT $lim
       DELETE r RETURN count(*) AS eliminados`,
      { lim: parseInt(limit) }
    );
    res.json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/relationships/:id/properties — eliminar props de 1 relación
router.delete("/:id/properties", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { propNames } = req.body;
    if (!Array.isArray(propNames) || propNames.length === 0) return res.status(400).json({ error: "propNames requerido" });
    const removes = propNames.map((p) => `r.\`${p}\``).join(", ");
    const rows = await runQuery(
      `MATCH ()-[r]->() WHERE id(r) = $id REMOVE ${removes} RETURN r`,
      { id }
    );
    if (!rows.length) return res.status(404).json({ error: "No encontrada" });
    res.json(rows[0].r);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/relationships/:id — eliminar 1 relación
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await runQuery(`MATCH ()-[r]->() WHERE id(r) = $id DELETE r`, { id });
    res.json({ eliminada: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
