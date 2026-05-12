import { config } from "./config.js";
import { embedText } from "./embed.js";
import { getCollection } from "./mongo.js";

const MAX_CHARS_PER_CHUNK = 1400;
const OLLAMA_TIMEOUT_MS = 15 * 60 * 1000;

function trimChunkForPrompt(text) {
  if (text.length <= MAX_CHARS_PER_CHUNK) return text;
  return `${text.slice(0, MAX_CHARS_PER_CHUNK)}...`;
}

function buildPrompt(question, contexts) {
  const mergedContext = contexts
    .map(
      (chunk, index) =>
        `[${index + 1}] ${chunk.source_file} (${chunk.section}, ${chunk.year})\n${trimChunkForPrompt(chunk.text)}`
    )
    .join("\n\n---\n\n");

  return `You are a financial analyst assistant.

Answer ONLY using the provided context.
If not found, say "Not found in documents."

Context:
${mergedContext}

Question:
${question}`;
}

async function vectorSearch(queryEmbedding, topK, company, year) {
  const col = await getCollection();
  const filter = {};
  if (company) filter.company = company;
  if (year) filter.year = year;

  const vectorStage = {
    index: "chunks_vector_index",
    path: "embedding",
    queryVector: queryEmbedding,
    numCandidates: Math.max(topK * 20, 100),
    limit: topK,
  };

  if (Object.keys(filter).length) {
    vectorStage.filter = filter;
  }

  const pipeline = [
    {
      $vectorSearch: vectorStage,
    },
    {
      $project: {
        _id: 0,
        text: 1,
        company: 1,
        year: 1,
        source_file: 1,
        section: 1,
        score: { $meta: "vectorSearchScore" },
      },
    },
  ];

  return col.aggregate(pipeline).toArray();
}

async function generateAnswer(prompt) {
  const response = await fetch(`${config.ollamaBaseUrl}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(OLLAMA_TIMEOUT_MS),
    body: JSON.stringify({
      model: config.llmModel,
      prompt,
      stream: false,
      options: {
        temperature: 0.1,
        num_predict: 256,
      },
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Generation request failed: ${response.status} ${body}`);
  }

  const data = await response.json();
  return data.response?.trim() || "Not found in documents.";
}

export async function askQuestion({ question, company = "Apple", year }) {
  const queryEmbedding = await embedText(question);
  const chunks = await vectorSearch(queryEmbedding, config.topK, company, year);

  if (!chunks.length) {
    return { answer: "Not found in documents.", sources: [] };
  }

  const prompt = buildPrompt(question, chunks);
  const answer = await generateAnswer(prompt);
  const sources = [
    ...new Set(chunks.map((c) => `${c.source_file} - ${c.section}`)),
  ];

  return { answer, sources };
}
