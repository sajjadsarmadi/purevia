export type ImageMetadata = { width: number; height: number };

function uint32(bytes: Buffer, offset: number) { return bytes.readUInt32BE(offset); }

function dimensions(bytes: Buffer, mimeType: string): ImageMetadata | undefined {
  if (mimeType === "image/png" && bytes.length >= 24) return { width: uint32(bytes, 16), height: uint32(bytes, 20) };
  if (mimeType === "image/gif" && bytes.length >= 10) return { width: bytes.readUInt16LE(6), height: bytes.readUInt16LE(8) };
  if (mimeType === "image/webp" && bytes.length >= 30 && bytes.toString("ascii", 12, 16) === "VP8X") return { width: 1 + bytes[24]! + (bytes[25]! << 8) + (bytes[26]! << 16), height: 1 + bytes[27]! + (bytes[28]! << 8) + (bytes[29]! << 16) };
  if (mimeType === "image/jpeg" && bytes.length > 4) {
    let offset = 2;
    while (offset + 9 < bytes.length) {
      if (bytes[offset]! !== 0xff) { offset += 1; continue; }
      const marker = bytes[offset + 1]!; offset += 2;
      if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      if (offset + 2 > bytes.length) break;
      const segmentLength = bytes.readUInt16BE(offset);
      if (segmentLength < 2 || offset + segmentLength > bytes.length) break;
      const isSof = (marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb) || (marker >= 0xcd && marker <= 0xcf);
      if (isSof && segmentLength >= 7) return { height: bytes.readUInt16BE(offset + 3), width: bytes.readUInt16BE(offset + 5) };
      offset += segmentLength;
    }
  }
  return undefined;
}

export function decodeAndValidateImage(dataBase64: string, mimeType: string, maxBytes: number): { bytes: Buffer; metadata: ImageMetadata } | undefined {
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(dataBase64) || dataBase64.length === 0 || dataBase64.length % 4 !== 0) return undefined;
  const bytes = Buffer.from(dataBase64, "base64");
  if (!bytes.length || bytes.length > maxBytes) return undefined;
  const signatureMatches =
    (mimeType === "image/png" && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ||
    (mimeType === "image/jpeg" && bytes.length >= 3 && bytes[0]! === 0xff && bytes[1]! === 0xd8 && bytes[2]! === 0xff) ||
    (mimeType === "image/webp" && bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") ||
    (mimeType === "image/gif" && bytes.length >= 6 && (bytes.toString("ascii", 0, 6) === "GIF87a" || bytes.toString("ascii", 0, 6) === "GIF89a"));
  if (!signatureMatches) return undefined;
  const metadata = dimensions(bytes, mimeType);
  if (!metadata || !Number.isInteger(metadata.width) || !Number.isInteger(metadata.height) || metadata.width < 1 || metadata.height < 1 || metadata.width > 10000 || metadata.height > 10000) return undefined;
  return { bytes, metadata };
}
