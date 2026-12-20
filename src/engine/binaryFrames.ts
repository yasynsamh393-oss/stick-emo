/**
 * Compact binary framing for batched JPEG export chunks:
 * [uint32LE count] followed by `count` entries of [uint32LE byteLength][raw bytes...].
 * Avoids +33% base64 bloat and JSON serialization overhead during MP4 export.
 */

export function packJpegFramesBinary(frames: Uint8Array[]): Uint8Array {
  let totalBytes = 4;
  for (let i = 0; i < frames.length; i++) {
    totalBytes += 4 + frames[i].byteLength;
  }

  const out = new Uint8Array(totalBytes);
  const view = new DataView(out.buffer);
  view.setUint32(0, frames.length, true);

  let offset = 4;
  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i];
    view.setUint32(offset, frame.byteLength, true);
    offset += 4;
    out.set(frame, offset);
    offset += frame.byteLength;
  }
  return out;
}

export function unpackJpegFramesBinary(payload: Uint8Array): Uint8Array[] {
  if (payload.byteLength < 4) {
    throw new Error('حزمة الإطارات الثنائية غير مكتملة.');
  }
  const view = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
  const count = view.getUint32(0, true);
  if (count === 0 || count > 2000) {
    throw new Error('عدد الإطارات في الحزمة غير صالح.');
  }

  const frames: Uint8Array[] = [];
  let offset = 4;
  for (let i = 0; i < count; i++) {
    if (offset + 4 > payload.byteLength) {
      throw new Error('بيانات طول الإطار مبتورة.');
    }
    const len = view.getUint32(offset, true);
    offset += 4;
    if (offset + len > payload.byteLength) {
      throw new Error('محتوى الإطار مبتور.');
    }
    frames.push(payload.subarray(offset, offset + len));
    offset += len;
  }
  return frames;
}
