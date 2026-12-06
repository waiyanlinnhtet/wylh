import { createHash } from "node:crypto";
import "server-only";

export const UPLOAD_FOLDER = "wanhsta/posts";
export const ALLOWED_FORMATS = "jpg,png,webp,gif";

export function getCloudinaryConfig() {
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecrect = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecrect) return null;

    return { cloudName, apiKey, apiSecrect};
}

export function signUploadParams(
    params: Record<string, string | number>,
    apiSecrect: string,
) {
    const toSign = Object.keys(params)
        .sort()
        .map((key) => `${key}=${params[key]}`)
        .join("&");

    return createHash("sha1")
        .update(toSign + apiSecrect)
        .digest("hex");
}