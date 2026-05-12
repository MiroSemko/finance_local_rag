import { config } from "./config.js";

function isConnectionRefused(err) {
  if (!err) return false;
  if (err.code === "ECONNREFUSED") return true;
  const { cause } = err;
  if (cause?.code === "ECONNREFUSED") return true;
  if (Array.isArray(cause?.errors)) {
    return cause.errors.some((e) => e?.code === "ECONNREFUSED");
  }
  return false;
}

export async function embedText(text) {
  let response;
  try {
    response = await fetch(`${config.ollamaBaseUrl}/api/embeddings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.embeddingModel,
        prompt: text,
      }),
    });
  } catch (err) {
    if (isConnectionRefused(err)) {
      throw new Error(
        `Cannot reach Ollama at ${config.ollamaBaseUrl} (connection refused). Start Ollama (Windows app or \`docker compose up -d ollama\`) and pull ${config.embeddingModel}.`
      );
    }
    throw err;
  }

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Embedding request failed: ${response.status} ${body}`);
  }

  const data = await response.json();
  if (!data.embedding) {
    throw new Error("Embedding response did not include an embedding vector");
  }

  return data.embedding;
}
