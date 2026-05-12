import fs from "fs/promises";
import path from "path";
import pdf from "pdf-parse";
import { config } from "./config.js";
import { chunkText, cleanText, detectSection } from "./chunk.js";
import { embedText } from "./embed.js";
import { closeMongo, createIndexes, getCollection } from "./mongo.js";

function extractYear(fileName) {
  const match = fileName.match(/(20\d{2})/);
  return match ? Number(match[1]) : null;
}

async function parsePdf(filePath) {
  const dataBuffer = await fs.readFile(filePath);
  const pdfData = await pdf(dataBuffer);
  return cleanText(pdfData.text || "");
}

async function ingest() {
  const col = await getCollection();
  await createIndexes();

  const entries = await fs.readdir(config.datasetDir, { withFileTypes: true });
  const pdfFiles = entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".pdf"))
    .map((entry) => entry.name);

  if (!pdfFiles.length) {
    throw new Error(`No PDF files found in ${config.datasetDir}`);
  }

  console.log(`Found ${pdfFiles.length} PDF files`);

  for (const fileName of pdfFiles) {
    const fullPath = path.join(config.datasetDir, fileName);
    const year = extractYear(fileName);
    console.log(`Processing ${fileName}`);

    const fullText = await parsePdf(fullPath);
    const chunks = chunkText(fullText, config.chunkSize, config.chunkOverlap);

    await col.deleteMany({ source_file: fileName });

    const docs = [];
    for (const text of chunks) {
      if (text.trim().length < 50) continue;
      const embedding = await embedText(text);
      docs.push({
        text,
        embedding,
        company: "Apple",
        year,
        source_file: fileName,
        section: detectSection(text),
      });
    }

    if (docs.length) {
      await col.insertMany(docs, { ordered: false });
      console.log(`Inserted ${docs.length} chunks from ${fileName}`);
    } else {
      console.log(`No usable chunks from ${fileName}`);
    }
  }

  const total = await col.countDocuments();
  console.log(`Ingestion finished. Total chunks: ${total}`);
}

ingest()
  .catch((error) => {
    console.error("Ingestion failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeMongo();
  });
