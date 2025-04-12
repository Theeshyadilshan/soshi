-- DropForeignKey
ALTER TABLE "VideoDisLike" DROP CONSTRAINT "VideoDisLike_videoId_fkey";

-- DropForeignKey
ALTER TABLE "VideoLike" DROP CONSTRAINT "VideoLike_videoId_fkey";

-- AlterTable
ALTER TABLE "VideoDisLike" ALTER COLUMN "videoId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "VideoLike" ALTER COLUMN "videoId" SET DATA TYPE TEXT;

-- AddForeignKey
ALTER TABLE "VideoLike" ADD CONSTRAINT "VideoLike_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Video"("videoId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoDisLike" ADD CONSTRAINT "VideoDisLike_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Video"("videoId") ON DELETE RESTRICT ON UPDATE CASCADE;
