import { MongoClient } from "mongodb";
import { config } from "./config.js";

let client;
let collection;

export async function getCollection() {
  if (collection) {
    return collection;
  }

  client = new MongoClient(config.mongoUri);
  await client.connect();
  const db = client.db(config.mongoDbName);
  collection = db.collection(config.mongoCollection);
  return collection;
}

export async function createIndexes() {
  const col = await getCollection();
  await col.createIndex({ company: 1, year: 1 });
  await col.createIndex({ source_file: 1 });

  try {
    await col.createSearchIndex({
      name: "chunks_vector_index",
      type: "vectorSearch",
      definition: {
        fields: [
          {
            type: "vector",
            path: "embedding",
            numDimensions: 768,
            similarity: "cosine",
          },
          {
            type: "filter",
            path: "company",
          },
          {
            type: "filter",
            path: "year",
          },
        ],
      },
    });
  } catch (error) {
    if (!String(error.message).includes("already exists")) {
      console.warn("Vector index creation skipped:", error.message);
    }
  }
}

export async function closeMongo() {
  if (client) {
    await client.close();
  }
}
