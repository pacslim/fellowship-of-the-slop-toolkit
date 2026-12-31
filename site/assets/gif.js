/* A small GIF writer for the Slop Lab tools. Frames are palette indexes. Nothing leaves the page. */
(function (root) {
  function lzw(indexes, minCode) {
    const clear = 1 << minCode, end = clear + 1;
    let codeSize = minCode + 1, next = end + 1;
    const dict = new Map();
    const reset = () => { dict.clear(); for (let i = 0; i < clear; i++) dict.set(String.fromCharCode(i), i); codeSize = minCode + 1; next = end + 1 };
    reset();
    const out = [];
    let buf = 0, bits = 0;
    const emit = code => { buf |= code << bits; bits += codeSize; while (bits >= 8) { out.push(buf & 255); buf >>= 8; bits -= 8 } };
    emit(clear);
    let w = String.fromCharCode(indexes[0]);
    for (let i = 1; i < indexes.length; i++) {
      const k = String.fromCharCode(indexes[i]), wk = w + k;
      if (dict.has(wk)) w = wk;
      else {
        emit(dict.get(w));
        if (next < 4096) { dict.set(wk, next++); if (next === (1 << codeSize) + 1 && codeSize < 12) codeSize++ }
        else { emit(clear); reset() }
        w = k;
      }
    }
    emit(dict.get(w)); emit(end);
    if (bits) out.push(buf & 255);
    return out;
  }
  function blocks(bytes) {
    const out = [];
    for (let i = 0; i < bytes.length; i += 255) {
      const part = bytes.slice(i, i + 255);
      out.push(part.length, ...part);
    }
    out.push(0);
    return out;
  }
  function gif(frames, width, height, palette, delay) {
    if (!frames.length || palette.length < 2 || palette.length > 256) throw Error("Need frames and a palette of 2 to 256 colours.");
    let bits = 1; while ((1 << bits) < palette.length) bits++;
    const size = 1 << bits, table = [];
    for (let i = 0; i < size; i++) { const c = palette[i] || [0, 0, 0]; table.push(c[0], c[1], c[2]) }
    const bytes = [71, 73, 70, 56, 57, 97, width & 255, width >> 8, height & 255, height >> 8, 0xF0 | (bits - 1), 0, 0, ...table];
    bytes.push(0x21, 0xFF, 11, 78, 69, 84, 83, 67, 65, 80, 69, 50, 46, 48, 3, 1, 0, 0, 0);
    const wait = Math.max(2, delay | 0);
    for (const frame of frames) {
      if (frame.length !== width * height) throw Error("A frame has the wrong size.");
      bytes.push(0x21, 0xF9, 4, 0x04, wait & 255, wait >> 8, 0, 0);
      bytes.push(0x2C, 0, 0, 0, 0, width & 255, width >> 8, height & 255, height >> 8, 0);
      bytes.push(bits, ...blocks(lzw(frame, bits)));
    }
    bytes.push(0x3B);
    return new Uint8Array(bytes);
  }
  function nearest(r, g, b, palette) {
    let best = 0, dist = 1e9;
    for (let i = 0; i < palette.length; i++) {
      const p = palette[i], d = (r - p[0]) ** 2 + (g - p[1]) ** 2 + (b - p[2]) ** 2;
      if (d < dist) { dist = d; best = i }
    }
    return best;
  }
  function indexes(data, palette) {
    const out = new Uint8Array(data.length / 4);
    for (let i = 0, p = 0; i < data.length; i += 4, p++) out[p] = nearest(data[i], data[i + 1], data[i + 2], palette);
    return out;
  }
  root.SLOP_GIF = { gif, indexes };
})(typeof window === "undefined" ? globalThis : window);
