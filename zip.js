// The Android backup is a zip holding data.json. Reading: stored or deflated entries (DecompressionStream).
// Writing: one stored (uncompressed) entry, which Android's ZipInputStream reads fine.

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export function crc32(b) { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

/** The text of [name] inside a zip, or null. */
export async function readZipEntry(buf, name) {
  const b = new Uint8Array(buf), v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  // The central directory has the real sizes (local headers may defer them to a data descriptor).
  let eocd = -1; for (let i = b.length - 22; i >= 0; i--) if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) return null;
  let p = v.getUint32(eocd + 16, true); const count = v.getUint16(eocd + 10, true);
  for (let i = 0; i < count; i++) {
    const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nlen = v.getUint16(p + 28, true);
    const xlen = v.getUint16(p + 30, true), clen = v.getUint16(p + 32, true), local = v.getUint32(p + 42, true);
    const n = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nlen));
    if (n === name) {
      const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true), data = b.subarray(start, start + size);
      if (method === 0) return new TextDecoder().decode(data);
      if (method === 8) return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      throw new Error('zip method ' + method);
    }
    p += 46 + nlen + xlen + clen;
  }
  return null;
}

/** A zip with one stored file. */
export function makeZip(name, text) {
  const data = new TextEncoder().encode(text), nm = new TextEncoder().encode(name), crc = crc32(data);
  const local = new Uint8Array(30 + nm.length), cen = new Uint8Array(46 + nm.length), end = new Uint8Array(22);
  const lv = new DataView(local.buffer), cv = new DataView(cen.buffer), ev = new DataView(end.buffer);
  lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x800, true); lv.setUint32(14, crc, true);
  lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true); lv.setUint16(26, nm.length, true); local.set(nm, 30);
  cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x800, true); cv.setUint32(16, crc, true);
  cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true); cv.setUint16(28, nm.length, true); cen.set(nm, 46);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, 1, true); ev.setUint16(10, 1, true); ev.setUint32(12, cen.length, true); ev.setUint32(16, local.length + data.length, true);
  const out = new Uint8Array(local.length + data.length + cen.length + end.length);
  out.set(local, 0); out.set(data, local.length); out.set(cen, local.length + data.length); out.set(end, local.length + data.length + cen.length);
  return out;
}
