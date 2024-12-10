import { Prisma } from "@prisma/client";

export type PostComment = Prisma.PostCommentGetPayload<{
    include: {
      user: {
        select: {
          id: true;
          name: true;
          username: true;
          image: true;
        };
      };
      PostCommentLike:true
    };
  }>;
  export type Post = Prisma.PostGetPayload<{
    include: { user: true; likes: true; disLikes: true };
  }>;
