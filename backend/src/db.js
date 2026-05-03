const neo4j = require("neo4j-driver");
require("dotenv").config();

const driver = neo4j.driver(
  process.env.NEO4J_URI,
  neo4j.auth.basic(process.env.NEO4J_USERNAME, process.env.NEO4J_PASSWORD)
);

const DB = process.env.NEO4J_DATABASE || "neo4j";

async function runQuery(cypher, params = {}) {
  const session = driver.session({ database: DB });
  try {
    const result = await session.run(cypher, params);
    return result.records.map((r) => {
      const obj = {};
      r.keys.forEach((k) => {
        const val = r.get(k);
        obj[k] = serializeNeo4j(val);
      });
      return obj;
    });
  } finally {
    await session.close();
  }
}

function serializeNeo4j(val) {
  if (val === null || val === undefined) return val;
  if (neo4j.isInt(val)) return val.toNumber();
  if (typeof val === "object" && val.constructor && val.constructor.name === "Node") {
    return { _id: val.identity.toNumber(), _labels: val.labels, ...serializeProps(val.properties) };
  }
  if (typeof val === "object" && val.constructor && val.constructor.name === "Relationship") {
    return {
      _id: val.identity.toNumber(),
      _type: val.type,
      _startId: val.start.toNumber(),
      _endId: val.end.toNumber(),
      ...serializeProps(val.properties),
    };
  }
  if (Array.isArray(val)) return val.map(serializeNeo4j);
  if (typeof val === "object" && val !== null) {
    if (val.year !== undefined) return `${val.year.low}-${String(val.month.low).padStart(2,"0")}-${String(val.day.low).padStart(2,"0")}`;
    const out = {};
    for (const k in val) out[k] = serializeNeo4j(val[k]);
    return out;
  }
  return val;
}

function serializeProps(props) {
  const out = {};
  for (const k in props) out[k] = serializeNeo4j(props[k]);
  return out;
}

function toInt(v) { return neo4j.int(parseInt(v) || 0); }

module.exports = { runQuery, driver, toInt };
