/*
  Warnings:

  - A unique constraint covering the columns `[videoId,userId]` on the table `VideoDisLike` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[videoId,userId]` on the table `VideoLike` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "VideoDisLike" DROP CONSTRAINT "VideoDisLike_videoId_fkey";

-- DropForeignKey
ALTER TABLE "VideoLike" DROP CONSTRAINT "VideoLike_videoId_fkey";

-- CreateIndex
CREATE UNIQUE INDEX "VideoDisLike_videoId_userId_key" ON "VideoDisLike"("videoId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "VideoLike_videoId_userId_key" ON "VideoLike"("videoId", "userId");

-- AddForeignKey
ALTER TABLE "VideoLike" ADD CONSTRAINT "VideoLike_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Video"("videoId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoDisLike" ADD CONSTRAINT "VideoDisLike_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Video"("videoId") ON DELETE CASCADE ON UPDATE CASCADE;
