-- DropForeignKey
ALTER TABLE "VideoHistory" DROP CONSTRAINT "VideoHistory_videoId_fkey";

-- AlterTable
ALTER TABLE "VideoHistory" ALTER COLUMN "videoId" SET DATA TYPE TEXT;

-- AddForeignKey
ALTER TABLE "VideoHistory" ADD CONSTRAINT "VideoHistory_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Video"("videoId") ON DELETE CASCADE ON UPDATE CASCADE;
