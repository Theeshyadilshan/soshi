import { UTApi } from "uploadthing/server";

export const utapi = new UTApi();

export const uploadFile = async (file: File) => {
  try {
    const uploadResult = await utapi.uploadFiles([file]);

    return { url: uploadResult[0].data?.url, key: uploadResult[0].data?.key };
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Upload failed");
  }
};
export const deleteFile = async (fileKey: string) => {
  try {
    const result = await utapi.deleteFiles(fileKey);

    if (result.success) {
      console.log("File deleted successfully");
      return true;
    } else {
      console.error("Failed to delete file", result);
      return false;
    }
  } catch (error) {
    console.error("Error deleting file:", error);
    throw new Error(error instanceof Error ? error.message : "Delete failed");
  }
};
