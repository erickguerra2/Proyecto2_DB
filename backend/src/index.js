require("dotenv").config();
const express = require("express");
const cors = require("cors");

const nodesRouter = require("./routes/nodes");
const relationshipsRouter = require("./routes/relationships");
const queriesRouter = require("./routes/queries");
const csvRouter = require("./routes/csv");
const statsRouter = require("./routes/stats");
const socialRouter = require("./routes/social");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/nodes", nodesRouter);
app.use("/api/relationships", relationshipsRouter);
app.use("/api/queries", queriesRouter);
app.use("/api/csv", csvRouter);
app.use("/api/stats", statsRouter);
app.use("/api/social", socialRouter);

app.get("/", (_, res) => res.json({ status: "SocialGraph API running" }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Backend en http://localhost:${PORT}`));
