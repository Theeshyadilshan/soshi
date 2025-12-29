-- CreateEnum
CREATE TYPE "EmbeddingType" AS ENUM ('LAST_HOUR_ACTIVITY', 'WEEKLY_ROUTINE');

-- CreateTable
CREATE TABLE "UserEmbeddings" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "type" "EmbeddingType" NOT NULL,
    "embedding" DOUBLE PRECISION[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserEmbeddings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserEmbeddings_userId_type_idx" ON "UserEmbeddings"("userId", "type");
