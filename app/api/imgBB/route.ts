import { NextResponse } from "next/server";

const MAX_IMAGE_SIZE_BYTES = 32 * 1024 * 1024;
const UPLOAD_TIMEOUT_MS = 30_000;

type ImgBbResponse = {
  success?: boolean;
  data?: {
    url?: string;
    display_url?: string;
  };
};

export async function POST(request: Request) {
  try {
    const apiKey = process.env.IMGBB_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { success: false, message: "Image upload is not configured on the server." },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const image = formData.get("image");

    if (!(image instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Please select an image." },
        { status: 400 }
      );
    }

    if (!image.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, message: "Only image files are allowed." },
        { status: 400 }
      );
    }

    if (image.size === 0 || image.size > MAX_IMAGE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, message: "Image size must be less than 32 MB." },
        { status: 400 }
      );
    }

    const uploadData = new FormData();
    uploadData.append("image", image);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: uploadData,
        cache: "no-store",
        signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS),
      }
    );

    const result = (await response.json().catch(() => null)) as ImgBbResponse | null;
    const imageUrl = result?.data?.url ?? result?.data?.display_url;

    if (!response.ok || !result?.success || !imageUrl) {
      return NextResponse.json(
        { success: false, message: "Image upload failed." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      imageUrl,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Something went wrong while uploading the image." },
      { status: 500 }
    );
  }
}
