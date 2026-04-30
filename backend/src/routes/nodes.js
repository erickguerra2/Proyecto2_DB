const express = require("express");
const router = express.Router();
const { runQuery } = require("../db");

const VALID_LABELS = new Set([
  "User", "Post", "Comment", "Hashtag", "Group",
  "Moderator", "Admin", "Influencer", "Brand", "VIPUser",
]);

function validateLabels(labels) {
  if (!Array.isArray(labels) || labels.length === 0) throw new Error("Se requiere al menos 1 label");
  for (const l of labels) {
    if (!VALID_LABELS.has(l)) throw new Error(`Label inválido: ${l}`);
  }
}

function buildLabelStr(labels) {
  return labels.map((l) => `\`${l}\``).join(":");
}

// POST /api/nodes — crear nodo (1 label o 2+ labels)
router.post("/", async (req, res) => {
  try {
    const { labels, properties = {} } = req.body;
    validateLabels(labels);
    const labelStr = buildLabelStr(labels);
    const rows = await runQuery(
      `CREATE (n:${labelStr} $props) RETURN n`,
      { props: properties }
    );
    res.status(201).json(rows[0]?.n ?? {});
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// GET /api/nodes — listar nodos con filtros (single, multiple, agregaciones)
router.get("/", async (req, res) => {
  try {
    const { label, search, prop, value, limit = 50, aggregate } = req.query;
    if (!label || !VALID_LABELS.has(label)) return res.status(400).json({ error: "Label requerido y válido" });

    if (aggregate === "count") {
      const rows = await runQuery(`MATCH (n:\`${label}\`) RETURN count(n) AS total`);
      return res.json(rows[0]);
    }
    if (aggregate === "avg" && prop) {
      const rows = await runQuery(`MATCH (n:\`${label}\`) RETURN avg(n.\`${prop}\`) AS promedio`);
      return res.json(rows[0]);
    }
    if (aggregate === "max" && prop) {
      const rows = await runQuery(`MATCH (n:\`${label}\`) RETURN max(n.\`${prop}\`) AS maximo`);
      return res.json(rows[0]);
    }

    let cypher = `MATCH (n:\`${label}\`)`;
    const params = { lim: parseInt(limit) };

    if (search && prop) {
      cypher += ` WHERE toLower(toString(n.\`${prop}\`)) CONTAINS toLower($search)`;
      params.search = search;
    } else if (prop && value !== undefined) {
      cypher += ` WHERE toString(n.\`${prop}\`) = $value`;
      params.value = value;
    }

    cypher += ` RETURN n LIMIT $lim`;
    const rows = await runQuery(cypher, params);
    res.json(rows.map((r) => r.n));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/nodes/:id — un solo nodo por ID interno
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const rows = await runQuery(`MATCH (n) WHERE id(n) = $id RETURN n`, { id });
    if (!rows.length) return res.status(404).json({ error: "No encontrado" });
    res.json(rows[0].n);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PATCH /api/nodes/bulk/properties — agregar/actualizar props en múltiples nodos
router.patch("/bulk/properties", async (req, res) => {
  try {
    const { label, filterProp, filterValue, properties } = req.body;
    if (!VALID_LABELS.has(label)) return res.status(400).json({ error: "Label inválido" });
    let cypher = `MATCH (n:\`${label}\`)`;
    const params = { props: properties };
    if (filterProp && filterValue !== undefined) {
      cypher += ` WHERE toString(n.\`${filterProp}\`) = $fv`;
      params.fv = filterValue;
    }
    cypher += ` SET n += $props RETURN count(n) AS actualizados`;
    const rows = await runQuery(cypher, params);
    res.json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PATCH /api/nodes/:id/properties — agregar/actualizar props en 1 nodo
router.patch("/:id/properties", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { properties } = req.body;
    const rows = await runQuery(
      `MATCH (n) WHERE id(n) = $id SET n += $props RETURN n`,
      { id, props: properties }
    );
    if (!rows.length) return res.status(404).json({ error: "No encontrado" });
    res.json(rows[0].n);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/nodes/bulk/properties — eliminar props de múltiples nodos
router.delete("/bulk/properties", async (req, res) => {
  try {
    const { label, propNames, filterProp, filterValue } = req.body;
    if (!VALID_LABELS.has(label)) return res.status(400).json({ error: "Label inválido" });
    if (!Array.isArray(propNames) || propNames.length === 0) return res.status(400).json({ error: "propNames requerido" });
    let cypher = `MATCH (n:\`${label}\`)`;
    const params = {};
    if (filterProp && filterValue !== undefined) {
      cypher += ` WHERE toString(n.\`${filterProp}\`) = $fv`;
      params.fv = filterValue;
    }
    const removes = propNames.map((p) => `n.\`${p}\``).join(", ");
    cypher += ` REMOVE ${removes} RETURN count(n) AS modificados`;
    const rows = await runQuery(cypher, params);
    res.json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/nodes/bulk — eliminar múltiples nodos
router.delete("/bulk", async (req, res) => {
  try {
    const { label, filterProp, filterValue } = req.body;
    if (!VALID_LABELS.has(label)) return res.status(400).json({ error: "Label inválido" });
    let cypher = `MATCH (n:\`${label}\`)`;
    const params = {};
    if (filterProp && filterValue !== undefined) {
      cypher += ` WHERE toString(n.\`${filterProp}\`) = $fv`;
      params.fv = filterValue;
    }
    cypher += ` DETACH DELETE n RETURN count(*) AS eliminados`;
    const rows = await runQuery(cypher, params);
    res.json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/nodes/:id/properties — eliminar props de 1 nodo
router.delete("/:id/properties", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { propNames } = req.body;
    if (!Array.isArray(propNames) || propNames.length === 0) return res.status(400).json({ error: "propNames requerido" });
    const removes = propNames.map((p) => `n.\`${p}\``).join(", ");
    const rows = await runQuery(
      `MATCH (n) WHERE id(n) = $id REMOVE ${removes} RETURN n`,
      { id }
    );
    if (!rows.length) return res.status(404).json({ error: "No encontrado" });
    res.json(rows[0].n);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/nodes/:id — eliminar 1 nodo
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await runQuery(`MATCH (n) WHERE id(n) = $id DETACH DELETE n`, { id });
    res.json({ eliminado: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
