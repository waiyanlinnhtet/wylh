type UploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  allowedFormats: string;
};

export async function uploadImage(file: File): Promise<string> {
  const signRes = await fetch("/api/upload", { method: "POST" });
  if (!signRes.ok) throw new Error("Couldn't start upload");

  const s = (await signRes.json()) as UploadSignature;

  console.log("sign response keys:", Object.keys(s));

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", s.apiKey);
  form.append("timestamp", String(s.timestamp));
  form.append("signature", s.signature);
  form.append("folder", s.folder);
  form.append("allowed_formats", s.allowedFormats);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${s.cloudName}/image/upload`,
    { method: "POST", body: form },
  );

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    const reason = body?.error?.message;
    console.error("Cloudinary rejected the upload:", reason);
    throw new Error(reason ?? "Image upload failed");
  }

  const data = (await res.json()) as { secure_url?: string };
  if (!data.secure_url) throw new Error("Image upload failed");
  return data.secure_url;
}
