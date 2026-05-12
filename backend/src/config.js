import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 3001),
  mongoUri:
    process.env.MONGO_URI ||
    "mongodb://mongodb:27017/?directConnection=true",
  mongoDbName: process.env.MONGO_DB_NAME || "finance_rag",
  mongoCollection: process.env.MONGO_COLLECTION || "chunks",
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || "http://ollama:11434",
  llmModel: process.env.LLM_MODEL || "mistral",
  embeddingModel: process.env.EMBEDDING_MODEL || "nomic-embed-text",
  topK: Number(process.env.TOP_K || 6),
  chunkSize: Number(process.env.CHUNK_SIZE || 800),
  chunkOverlap: Number(process.env.CHUNK_OVERLAP || 150),
  datasetDir: process.env.DATASET_DIR || "/app/data",
};
