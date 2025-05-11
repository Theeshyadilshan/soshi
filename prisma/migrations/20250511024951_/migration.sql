-- CreateTable
CREATE TABLE "Short" (
    "id" SERIAL NOT NULL,
    "videoId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "thumbnail" TEXT NOT NULL,
    "thumbnailKey" TEXT,
    "views" INTEGER NOT NULL DEFAULT 0,
    "isUploading" BOOLEAN NOT NULL DEFAULT true,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Short_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShortLike" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "videoId" TEXT NOT NULL,

    CONSTRAINT "ShortLike_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShortDisLike" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "videoId" TEXT NOT NULL,

    CONSTRAINT "ShortDisLike_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShortComment" (
    "id" SERIAL NOT NULL,
    "comment" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "videoId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShortComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShortCommentLike" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "commentId" INTEGER NOT NULL,

    CONSTRAINT "ShortCommentLike_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShortCommentReply" (
    "id" SERIAL NOT NULL,
    "reply" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "commentId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShortCommentReply_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShortHistory" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "videoId" TEXT NOT NULL,

    CONSTRAINT "ShortHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Short_videoId_key" ON "Short"("videoId");

-- CreateIndex
CREATE UNIQUE INDEX "ShortLike_videoId_userId_key" ON "ShortLike"("videoId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "ShortDisLike_videoId_userId_key" ON "ShortDisLike"("videoId", "userId");

-- AddForeignKey
ALTER TABLE "Short" ADD CONSTRAINT "Short_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShortLike" ADD CONSTRAINT "ShortLike_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Short"("videoId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShortDisLike" ADD CONSTRAINT "ShortDisLike_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Short"("videoId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShortComment" ADD CONSTRAINT "ShortComment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShortComment" ADD CONSTRAINT "ShortComment_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Short"("videoId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShortCommentLike" ADD CONSTRAINT "ShortCommentLike_commentId_fkey" FOREIGN KEY ("commentId") REFERENCES "ShortComment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShortCommentReply" ADD CONSTRAINT "ShortCommentReply_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShortCommentReply" ADD CONSTRAINT "ShortCommentReply_commentId_fkey" FOREIGN KEY ("commentId") REFERENCES "ShortComment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShortHistory" ADD CONSTRAINT "ShortHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShortHistory" ADD CONSTRAINT "ShortHistory_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Short"("videoId") ON DELETE CASCADE ON UPDATE CASCADE;
