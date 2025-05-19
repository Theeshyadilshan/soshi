import { Post, Prisma, Short, Video } from "@prisma/client";

export type UserWithFollowers = Prisma.UserGetPayload<{
  include: {
    followers: true;
  };
}>;
export type VideoWithUser = Prisma.VideoGetPayload<{
  include: {
    user: true;
  };
}>;
export type ShortWithUser = Prisma.ShortGetPayload<{
  include: {
    user: true;
  };
}>;

export type PostWithUserLikesAndDislikes = Prisma.PostGetPayload<{
  include: {
    user: true;
    likes: true;
    disLikes: true;
  };
}>;
export type SearchResults = {
  users?: UserWithFollowers[];
  videos?: VideoWithUser[];
  shorts?: ShortWithUser[];
  posts?: PostWithUserLikesAndDislikes[];
};

export type Filters = {
  users?: boolean;
  videos?: boolean;
  shorts?: boolean;
  posts?: boolean;
};
export type Suggestions = {
  id: number | string;
  name: string;
  type: string;
};
