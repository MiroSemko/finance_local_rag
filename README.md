# Local Finance RAG (Apple 10-K)

![Screenshot of the chat UI: question, answer with citations, and sources](docs/finance_rag.png)

React UI, Express API, MongoDB Atlas Local (vector search), Ollama for embeddings + generation.

**Requires:** Docker Desktop, Node 20+ for local dev.

## Dev mode

Infra in Docker; backend and frontend run with Node on the host.

1. **Start MongoDB + Ollama** (wait until `finance-rag-mongodb` is healthy before ingest):

   ```bash
   docker compose up -d mongodb ollama
   ```

   **NVIDIA GPU (Docker):** add `-f docker-compose.gpu.yml` to that command. Needs a CUDA GPU and [Docker GPU support](https://docs.docker.com/desktop/features/gpu/).

2. **Pull models** (Docker):

   ```bash
   docker exec -it finance-rag-ollama ollama pull mistral
   docker exec -it finance-rag-ollama ollama pull nomic-embed-text
   ```

   If Ollama runs on Windows instead, use `ollama pull …` on the host and set `OLLAMA_BASE_URL=http://localhost:11434` in `backend/.env`; stop the compose `ollama` service so port `11434` is free.

3. **Backend:** `cd backend` → `cp .env.example .env` → `npm install` → `npm run ingest` → `npm start`

4. **Frontend:** `cd frontend` → `npm install` → `npm run dev`

5. Open `http://localhost:5173` (API health: `http://localhost:3001/health`).

## Full stack in Docker

```bash
docker compose up --build -d
```

Add `-f docker-compose.gpu.yml` if using NVIDIA in Docker. Then pull models (step 2 above) and run `docker compose exec backend npm run ingest`.

## API

- `POST /ask` — body: `{ "question": "…" }` → `{ "answer", "sources"[] }`
- `GET /health` — ok + chunk count

## Troubleshooting

**`ollama pull` / `registry.ollama.ai` / DNS in Docker:** `docker compose up -d --force-recreate ollama`, restart Docker. Or pull models with [native Ollama](https://ollama.com/download) and point `OLLAMA_BASE_URL` at `http://localhost:11434` (see step 2).

**Slow answers:** default Ollama in Docker is CPU-only; use `docker-compose.gpu.yml` or native Ollama on Windows for GPU.

MongoDB uses Atlas Local so `$vectorSearch` works locally.
