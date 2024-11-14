import { UTApi } from "uploadthing/server";

export const utapi = new UTApi();

export const uploadFile = async (file: File) => {
  try {
    const uploadResult = await utapi.uploadFiles([file]);

    return uploadResult[0].data?.url;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Upload failed");
  }
};
