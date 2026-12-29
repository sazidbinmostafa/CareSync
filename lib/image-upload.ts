const MAX_IMAGE_SIZE_BYTES = 32 * 1024 * 1024;

/**
 * Upload an image file through the server-side ImgBB proxy route (/api/imgBB).
 * The ImgBB API key stays private on the Next.js server (IMGBB_API_KEY).
 * Returns the resulting hosted image URL to be saved via the profile API.
 */
export async function uploadImageToImgBB(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Only image files are allowed.");
  }

  if (file.size === 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error("Image size must be less than 32 MB.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch("/api/imgBB", {
    method: "POST",
    body: formData,
  });

  const data = (await response.json().catch(() => null)) as {
    success?: boolean;
    imageUrl?: string;
    message?: string;
  } | null;

  const imageUrl = typeof data?.imageUrl === "string" ? data.imageUrl.trim() : "";
  if (!response.ok || !data?.success || !imageUrl) {
    throw new Error(data?.message || "Image upload failed.");
  }

  return imageUrl;
}
