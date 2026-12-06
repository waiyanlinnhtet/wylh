import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import {
  ALLOWED_FORMATS,
  UPLOAD_FOLDER,
  getCloudinaryConfig,
  signUploadParams,
} from "@/lib/cloudinary/sign";

export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const config = getCloudinaryConfig();
  if (!config) {
    console.error("Cloudinary environment variables are missing");
    return NextResponse.json({ error: "Uploads are not configured" }, { status: 500 });
  }

  const timestamp = Math.round(Date.now() / 1000);

  const signature = signUploadParams(
    { allowed_formats: ALLOWED_FORMATS, folder: UPLOAD_FOLDER, timestamp },
    config.apiSecrect,
  );

  return NextResponse.json({
    cloudName: config.cloudName,
    apiKey: config.apiKey,
    timestamp,
    signature,
    folder: UPLOAD_FOLDER,
    allowedFormats: ALLOWED_FORMATS,
  });
}