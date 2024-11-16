/*
  Warnings:

  - Changed the type of `userId` on the `PostDisLike` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `userId` on the `PostLike` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "PostDisLike" DROP COLUMN "userId",
ADD COLUMN     "userId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "PostLike" DROP COLUMN "userId",
ADD COLUMN     "userId" INTEGER NOT NULL;
