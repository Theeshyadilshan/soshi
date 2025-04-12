-- CreateTable
CREATE TABLE "VideoLike" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "VideoLike_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VideoDisLike" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "VideoDisLike_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_VideoToVideoLike" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "_VideoToVideoDisLike" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_VideoToVideoLike_AB_unique" ON "_VideoToVideoLike"("A", "B");

-- CreateIndex
CREATE INDEX "_VideoToVideoLike_B_index" ON "_VideoToVideoLike"("B");

-- CreateIndex
CREATE UNIQUE INDEX "_VideoToVideoDisLike_AB_unique" ON "_VideoToVideoDisLike"("A", "B");

-- CreateIndex
CREATE INDEX "_VideoToVideoDisLike_B_index" ON "_VideoToVideoDisLike"("B");

-- AddForeignKey
ALTER TABLE "_VideoToVideoLike" ADD CONSTRAINT "_VideoToVideoLike_A_fkey" FOREIGN KEY ("A") REFERENCES "Video"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_VideoToVideoLike" ADD CONSTRAINT "_VideoToVideoLike_B_fkey" FOREIGN KEY ("B") REFERENCES "VideoLike"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_VideoToVideoDisLike" ADD CONSTRAINT "_VideoToVideoDisLike_A_fkey" FOREIGN KEY ("A") REFERENCES "Video"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_VideoToVideoDisLike" ADD CONSTRAINT "_VideoToVideoDisLike_B_fkey" FOREIGN KEY ("B") REFERENCES "VideoDisLike"("id") ON DELETE CASCADE ON UPDATE CASCADE;
