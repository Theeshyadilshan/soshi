// app/api/update-embeddings/route.ts
import { NextRequest, NextResponse } from "next/server";
import { updateAllVideoEmbeddings } from "@/lib/updateEmbeddings";

export async function GET(req: NextRequest) {
  try {
    await updateAllVideoEmbeddings();
    return NextResponse.json({ message: "Embeddings updated!" }, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Failed to update embeddings" }, { status: 500 });
  }
}
