import crypto from "node:crypto";
import path from "node:path";

export function isSeedAuthorized(request: Request, env: NodeJS.ProcessEnv = process.env): boolean {
  const secret = env.SEED_SECRET;
  const isProd = env.NODE_ENV === "production";

  if (!secret || secret.trim().length === 0) {
    return !isProd;
  }

  const provided = request.headers.get("x-seed-secret") || "";
  const expectedBuf = Buffer.from(secret, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");

  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export function isValidAudioFilename(filename: string): boolean {
  if (!filename || typeof filename !== "string") return false;
  if (filename.includes("\0") || filename.includes("/") || filename.includes("\\") || filename.includes("..")) {
    return false;
  }
  if (path.basename(filename) !== filename) return false;
  return /^[a-f0-9]{24}_(male|female|example)\.mp3$/.test(filename);
}
