import axios from "axios";
import { getPool } from "./ai";

// Function to get embeddings from AI service
export async function getEmbeddings(text: string) {
  try {
    const aiResponse = await axios.post(
      `${process.env.AI_URL}/get-embeddings`,
      { text }
    );
    return aiResponse.data.embeddings; // returns number[]
  } catch (error) {
    console.error("Error getting embeddings:", error);
    throw error;
  }
}

// Function to update all embeddings in DB
export async function updateAllVideoEmbeddings() {
  const pool = await getPool();

  // 1. Get all rows
  const { rows } = await pool.query<{ id: number; content: string }>(
    `SELECT id, content FROM videoembeddings`
  );

  // 2. Loop through each row and update embedding
  for (const row of rows) {
    try {
      const embedding = await getEmbeddings(row.content);
      await pool.query(
        `UPDATE videoembeddings 
         SET embedding = $1 
         WHERE id = $2`,
        [`[${embedding.join(",")}]`, row.id]
      );
      console.log(`Updated embedding for id ${row.id}`);
    } catch (err) {
      console.error(`Failed to update embedding for id ${row.id}`, err);
    }
  }
}


