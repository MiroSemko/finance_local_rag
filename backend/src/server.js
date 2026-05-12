import cors from "cors";
import express from "express";
import { config } from "./config.js";
import { askQuestion } from "./rag.js";
import { createIndexes, getCollection } from "./mongo.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/health", async (_req, res) => {
  try {
    const col = await getCollection();
    const count = await col.estimatedDocumentCount();
    res.json({ ok: true, chunks: count });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

app.post("/ask", async (req, res) => {
  const { question, company, year } = req.body || {};
  if (!question || typeof question !== "string") {
    return res.status(400).json({ error: "question is required" });
  }

  try {
    const result = await askQuestion({ question, company, year });
    return res.json(result);
  } catch (error) {
    console.error("Ask failed:", error);
    return res.status(500).json({ error: "Failed to answer question" });
  }
});

async function start() {
  await getCollection();
  await createIndexes();
  app.listen(config.port, () => {
    console.log(`Backend listening on port ${config.port}`);
  });
}

start().catch((error) => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
