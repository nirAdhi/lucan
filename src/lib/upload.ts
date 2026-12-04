import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/**
 * Saves an uploaded photo under public/uploads so it's served like any other static asset
 * (and can go through next/image, same as the /brand/* logo files) - no custom file-serving
 * route needed. In Docker this directory is a mounted volume (see docker-compose.yml) so
 * uploads survive a container recreate.
 *
 * Every upload is decoded and re-encoded with sharp before it is written. That does three
 * things at once:
 *  - It proves the file really is an image. The browser's stated type is only a claim;
 *    something that is not a decodable JPEG, PNG or WebP is rejected here.
 *  - It strips the metadata. Phone photos carry GPS coordinates, the device and the time -
 *    not something to publish alongside a patient's before-and-after picture.
 *  - It caps the size. A 12-megapixel upload becomes at most 1600px on its long side, so
 *    one careless upload cannot add megabytes to a public page.
 *
 * The filename is a server-generated UUID; nothing the uploader typed reaches the path.
 */
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_BYTES = 8 * 1024 * 1024; // 8MB - next.config.ts allows 10MB request bodies for this
const MAX_SIDE = 1600;
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp"]);

export async function saveUploadedPhoto(file: File): Promise<string> {
  if (file.size > MAX_BYTES) {
    throw new Error("Image must be 8MB or smaller.");
  }

  const input = Buffer.from(await file.arrayBuffer());

  let output: Buffer;
  try {
    const image = sharp(input, { failOn: "error", limitInputPixels: 50_000_000 });
    const { format } = await image.metadata();
    if (!format || !ALLOWED_FORMATS.has(format)) throw new Error("unsupported format");

    output = await image
      .rotate() // apply the camera's orientation, since the tag that records it is about to go
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 84, mozjpeg: true }) // no .withMetadata(): EXIF, GPS and ICC are dropped
      .toBuffer();
  } catch {
    throw new Error("That file is not a JPEG, PNG or WebP image the site can read.");
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  const filename = `${randomUUID()}.jpg`;
  await writeFile(path.join(UPLOAD_DIR, filename), output);

  return `/uploads/${filename}`;
}

/**
 * Deletes a previously uploaded photo from disk. Call it when a photo is replaced or its
 * record is deleted: without this the file stays reachable at its URL for ever, which
 * matters most for a patient photo whose consent has been withdrawn.
 *
 * Only ever touches files this module created - a URL that is not exactly
 * /uploads/<uuid>.<ext> (the committed /team portraits, anything with a path in it) is
 * ignored. Never throws: a file that is already gone is the outcome that was wanted.
 */
export async function deleteUploadedPhoto(url: string | null | undefined): Promise<void> {
  if (!url) return;
  const match = /^\/uploads\/([0-9a-f-]{36}\.(?:jpg|png|webp))$/i.exec(url);
  if (!match) return;
  try {
    await unlink(path.join(UPLOAD_DIR, match[1]));
  } catch {
    // Already removed, or never written.
  }
}
