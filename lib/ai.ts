import { OllamaEmbeddings } from "@langchain/ollama";
import { Pool, QueryResult } from "pg";

interface VideoEmbedding {
  id: number;
  videoid: string;
  content: string | null;
  distance?: number;
}

const getPool = (() => {
  let instance: Pool | null = null;
  let initialized = false;

  async function initialize(pool: Pool): Promise<void> {
    if (initialized) return;
    try {
      await pool.query("CREATE EXTENSION IF NOT EXISTS vector");

      const createVideoEmbeddingsTable = `
      CREATE TABLE IF NOT EXISTS videoembeddings (
        id SERIAL PRIMARY KEY,
        videoid TEXT NOT NULL,
        content TEXT,
        embedding VECTOR(768)
      );
    `;

      const createShortEmbeddingsTable = `
      CREATE TABLE IF NOT EXISTS shortembeddings (
        id SERIAL PRIMARY KEY,
        videoid TEXT NOT NULL,
        content TEXT,
        embedding VECTOR(768)
      );
    `;

      await pool.query(createVideoEmbeddingsTable);
      await pool.query(createShortEmbeddingsTable);
      initialized = true;
      console.log("Database initialized successfully");
    } catch (error) {
      console.error("Error initializing database:", error);
      throw error;
    }
  }

  return async () => {
    if (!instance) {
      instance = new Pool({
        host: process.env.PGHOST,
        user: process.env.PGUSER,
        password: process.env.PGPASSWORD,
        database: process.env.PGDATABASE,
        port: Number(process.env.PGPORT),
      });
      await initialize(instance);
    }
    return instance;
  };
})();

export async function storeVideoEmbedding(
  videoid: string,
  content: string,
  embedding: number[]
): Promise<number> {
  const pool = await getPool();
  const query = `
    INSERT INTO videoembeddings (videoid, content, embedding)
    VALUES ($1, $2, $3)
    RETURNING id;
  `;
  const values = [videoid, content, `[${embedding.join(",")}]`];
  const res: QueryResult<{ id: number }> = await pool.query(query, values);
  return res.rows[0].id;
}

export async function generateAndStoreVideoEmbedding(
  videoid: string,
  content: string
): Promise<number> {
  console.log(process.env.OLLAMA_BASE_URL);
  
  const embeddings = new OllamaEmbeddings({
    model: "nomic-embed-text",
    baseUrl: process.env.OLLAMA_BASE_URL,
  });

  const embedding: number[] = await embeddings.embedQuery(content);
  const id: number = await storeVideoEmbedding(videoid, content, embedding);
  console.log(`Stored video embedding with ID: ${id} for video: ${videoid}`);
  return id;
}

export async function searchSimilarVideosForVideo(
  queryText: string,
  limit: number = 2,
  videoId: string
): Promise<VideoEmbedding[]> {
  const pool = await getPool();
  const embeddings = new OllamaEmbeddings({
    model: "nomic-embed-text",
    baseUrl: process.env.OLLAMA_BASE_URL,
  });

  const queryEmbedding: number[] = await embeddings.embedQuery(queryText);

  const query = `
    SELECT id, videoid, content, embedding <-> $1::vector AS distance
    FROM videoembeddings
    WHERE videoid != $3
    ORDER BY embedding <-> $1::vector
    LIMIT $2;
  `;

  const values = [`[${queryEmbedding.join(",")}]`, limit, videoId];
  const res: QueryResult<VideoEmbedding> = await pool.query(query, values);
  return res.rows;
}

// export async function searchSimilarVideos(
//     queryText: string,
//     limit: number = 2,
//     page: number = 1
//   ): Promise<VideoEmbedding[]> {
//     const pool = await getPool();
//     const embeddings = new OllamaEmbeddings({
//       model: "nomic-embed-text",
//       baseUrl: process.env.OLLAMA_BASE_URL,
//     });

//     const queryEmbedding: number[] = await embeddings.embedQuery(queryText);
//     const offset = (page - 1) * limit;
//     const query = `
//       SELECT id, videoid, content, embedding <-> $1::vector AS distance
//       FROM videoembeddings
//       ORDER BY embedding <-> $1::vector
//       LIMIT $2 OFFSET $3;
//     `;
//     const values = [`[${queryEmbedding.join(",")}]`, limit, offset];
//     const res: QueryResult<VideoEmbedding> = await pool.query(query, values);
//     return res.rows;
//   }
export async function searchSimilarVideosHomepage(
  queryText: string,
  limit: number = 2,
  page: number = 1
): Promise<{
  results: VideoEmbedding[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
}> {
  const pool = await getPool();
  const embeddings = new OllamaEmbeddings({
    model: "nomic-embed-text",
    baseUrl: process.env.OLLAMA_BASE_URL,
  });

  const queryEmbedding: number[] = await embeddings.embedQuery(queryText);
  const offset = (page - 1) * limit;

  const countQuery = `SELECT COUNT(*) AS total FROM videoembeddings`;
  const countRes: QueryResult<{ total: string }> = await pool.query(countQuery);
  const totalItems = parseInt(countRes.rows[0].total, 10);
  const totalPages = Math.ceil(totalItems / limit);

  const query = `
    SELECT id, videoid, content, embedding <-> $1::vector AS distance
    FROM videoembeddings
    ORDER BY embedding <-> $1::vector
    LIMIT $2 OFFSET $3;
  `;
  const values = [`[${queryEmbedding.join(",")}]`, limit, offset];
  const res: QueryResult<VideoEmbedding> = await pool.query(query, values);

  return {
    results: res.rows,
    totalItems,
    totalPages,
    currentPage: page,
  };
}

export async function deleteVideoEmbeddingsByVideoId(videoId: string) {
  const pool = await getPool();

  await pool.query("DELETE FROM videoembeddings WHERE videoid = $1", [videoId]);
}
export async function updateVideoEmbedding(
  videoid: string,
  newContent: string
): Promise<boolean> {
  const pool = await getPool();

  const embeddings = new OllamaEmbeddings({
    model: "nomic-embed-text",
    baseUrl: process.env.OLLAMA_BASE_URL,
  });

  try {
    const newEmbedding: number[] = await embeddings.embedQuery(newContent);

    const updateQuery = `
      UPDATE videoembeddings
      SET content = $1,
          embedding = $2
      WHERE videoid = $3;
    `;

    const values = [newContent, `[${newEmbedding.join(",")}]`, videoid];
    await pool.query(updateQuery, values);

    console.log(`Updated embedding for video: ${videoid}`);
    return true;
  } catch (error) {
    console.error("Error updating video embedding:", error);
    return false;
  }
}

// shorts
export async function storeShortEmbedding(
  videoid: string,
  content: string,
  embedding: number[]
): Promise<number> {
  const pool = await getPool();
  const query = `
    INSERT INTO shortembeddings (videoid, content, embedding)
    VALUES ($1, $2, $3)
    RETURNING id;
  `;
  const values = [videoid, content, `[${embedding.join(",")}]`];
  const res: QueryResult<{ id: number }> = await pool.query(query, values);
  return res.rows[0].id;
}

export async function generateAndStoreShortEmbedding(
  videoid: string,
  content: string
): Promise<number> {
  const embeddings = new OllamaEmbeddings({
    model: "nomic-embed-text",
    baseUrl: process.env.OLLAMA_BASE_URL,
  });

  const embedding: number[] = await embeddings.embedQuery(content);
  const id: number = await storeShortEmbedding(videoid, content, embedding);
  console.log(`Stored short embedding with ID: ${id} for short: ${videoid}`);
  return id;
}
export async function searchSimilarShortsHomepage(
  queryText: string,
  limit: number = 2,
  page: number = 1
): Promise<{
  results: VideoEmbedding[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
}> {
  const pool = await getPool();
  const embeddings = new OllamaEmbeddings({
    model: "nomic-embed-text",
    baseUrl: process.env.OLLAMA_BASE_URL,
  });

  const queryEmbedding: number[] = await embeddings.embedQuery(queryText);
  const offset = (page - 1) * limit;

  const countQuery = `SELECT COUNT(*) AS total FROM shortembeddings`;
  const countRes: QueryResult<{ total: string }> = await pool.query(countQuery);
  const totalItems = parseInt(countRes.rows[0].total, 10);
  const totalPages = Math.ceil(totalItems / limit);

  const query = `
    SELECT id, videoid, content, embedding <-> $1::vector AS distance
    FROM shortembeddings
    ORDER BY embedding <-> $1::vector
    LIMIT $2 OFFSET $3;
  `;
  const values = [`[${queryEmbedding.join(",")}]`, limit, offset];
  const res: QueryResult<VideoEmbedding> = await pool.query(query, values);
  console.log('gg');
  
  console.log({ totalItems, totalPages, page });

  return {
    results: res.rows,
    totalItems,
    totalPages,
    currentPage: page,
  };
}
export async function deleteShortEmbeddingsByVideoId(videoId: string) {
  const pool = await getPool();

  await pool.query("DELETE FROM shortembeddings WHERE videoid = $1", [videoId]);
}
export async function updateShortEmbedding(
  videoid: string,
  newContent: string
): Promise<boolean> {
  const pool = await getPool();

  const embeddings = new OllamaEmbeddings({
    model: "nomic-embed-text",
    baseUrl: process.env.OLLAMA_BASE_URL,
  });

  try {
    const newEmbedding: number[] = await embeddings.embedQuery(newContent);

    const updateQuery = `
      UPDATE shortembeddings
      SET content = $1,
          embedding = $2
      WHERE videoid = $3;
    `;

    const values = [newContent, `[${newEmbedding.join(",")}]`, videoid];
    await pool.query(updateQuery, values);

    console.log(`Updated embedding for video: ${videoid}`);
    return true;
  } catch (error) {
    console.error("Error updating video embedding:", error);
    return false;
  }
}
// close database

export async function closeDatabase(): Promise<void> {
  const pool = await getPool();
  await pool.end();
}
