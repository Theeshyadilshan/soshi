-- CreateTable
CREATE TABLE "PostDisLike" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "postId" INTEGER NOT NULL,

    CONSTRAINT "PostDisLike_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "PostDisLike" ADD CONSTRAINT "PostDisLike_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
