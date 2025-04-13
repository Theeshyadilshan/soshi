"use server";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { formatError } from "@/lib/utils";
import { LoginFormData, loginSchema } from "@/schema/signInSchema";
import { SignUpFormData, signUpSchema } from "@/schema/signUpSchema";
import bcrypt from "bcrypt";
import { getServerSession } from "next-auth";

export const signUpUser = async (data: SignUpFormData) => {
  try {
    const validatedData = signUpSchema.parse(data);
    const { name, username, email, password } = validatedData;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        username,
        email,
        password: hashedPassword,
      },
    });
    return { success: true, user };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const signInUser = async (data: LoginFormData) => {
  try {
    const validatedData = loginSchema.parse(data);
    const { email, password } = validatedData;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return { success: false, error: "User not found" };
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return { success: false, error: "Invalid credentials" };
    }

    return { success: true, user };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};
export const toggleFollowAction = async (followingId: number) => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const followerId = +session.user.id;

  try {
    const existingFollow = await prisma.follows.findUnique({
      where: {
        followerId_followingId: {
          followerId: followerId,
          followingId: followingId,
        },
      },
    });

    if (existingFollow) {
      await prisma.follows.delete({
        where: {
          followerId_followingId: {
            followerId: followerId,
            followingId: followingId,
          },
        },
      });

      return {
        success: true,
        message: `User ${followerId} unfollowed user ${followingId}`,
      };
    } else {
      await prisma.follows.create({
        data: {
          followerId: followerId,
          followingId: followingId,
        },
      });

      return {
        success: true,
        message: `User ${followerId} followed user ${followingId}`,
      };
    }
  } catch (error) {
    return { success: false, error:formatError(error)  };
  }
};

export const getUserDetailsAction = async (userId: number) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        image: true,
        isAdmin: true,
        createdAt: true,
        followers:true,
        following:true,
      },
    });

    if (!user) {
      return { success: false, error: "User not found" };
    }

    return { success: true, user };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const getFollowersAction = async () => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const userId = +session.user.id;
  try {
    const followers = await prisma.follows.findMany({
      where: {
        followingId: userId,
      },
      include: {
        follower: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            image: true,
          },
        },
      },
    });

    if (!followers.length) {
      return { success: false, error: "No followers found" };
    }

    return {
      success: true,
      followers: followers.map(follow => follow.follower),
    };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const getFollowingsAction = async () => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const userId = +session.user.id;
  try {
    const followings = await prisma.follows.findMany({
      where: {
        followerId: userId,
      },
      include: {
        following: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            image: true,
          },
        },
      },
    });

    if (!followings.length) {
      return { success: false, error: "No followings found" };
    }

    return {
      success: true,
      followings: followings.map(follow => follow.following),
    };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

