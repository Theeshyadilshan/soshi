/*
  Warnings:

  - You are about to drop the `_VideoToVideoDisLike` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_VideoToVideoLike` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `videoId` to the `VideoDisLike` table without a default value. This is not possible if the table is not empty.
  - Added the required column `videoId` to the `VideoLike` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "_VideoToVideoDisLike" DROP CONSTRAINT "_VideoToVideoDisLike_A_fkey";

-- DropForeignKey
ALTER TABLE "_VideoToVideoDisLike" DROP CONSTRAINT "_VideoToVideoDisLike_B_fkey";

-- DropForeignKey
ALTER TABLE "_VideoToVideoLike" DROP CONSTRAINT "_VideoToVideoLike_A_fkey";

-- DropForeignKey
ALTER TABLE "_VideoToVideoLike" DROP CONSTRAINT "_VideoToVideoLike_B_fkey";

-- AlterTable
ALTER TABLE "VideoDisLike" ADD COLUMN     "videoId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "VideoLike" ADD COLUMN     "videoId" INTEGER NOT NULL;

-- DropTable
DROP TABLE "_VideoToVideoDisLike";

-- DropTable
DROP TABLE "_VideoToVideoLike";

-- AddForeignKey
ALTER TABLE "VideoLike" ADD CONSTRAINT "VideoLike_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Video"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoDisLike" ADD CONSTRAINT "VideoDisLike_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Video"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
