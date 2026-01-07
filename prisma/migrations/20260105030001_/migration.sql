-- CreateTable
CREATE TABLE "PhysiologicalSignal" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "bvp" DOUBLE PRECISION NOT NULL,
    "eda" DOUBLE PRECISION NOT NULL,
    "hr" DOUBLE PRECISION NOT NULL,
    "temp" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PhysiologicalSignal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PhysiologicalSignal_createdAt_idx" ON "PhysiologicalSignal"("createdAt");
