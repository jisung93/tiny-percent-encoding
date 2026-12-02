// Percent-encoding at the byte level.
//
// The WHATWG URL Standard distinguishes between the "query" percent-encode
// set and the "path" percent-encode set, and between encoding a whole URL
// versus a single component. Rather than guess which one a caller wants, this
// module exposes two explicit pairs:
//
//   encode / decode           - strict component encoding: everything outside
//                               of ALPHA / DIGIT / '-' / '.' / '_' / '~' is
//                               escaped. This is the safest default because the
//                               result never contains a character that could be
//                               reinterpreted as a delimiter.
//
//   encodeComponent / decodeComponent
//                             - same escaping rules, but spaces become '+'.
//                               This matches application/x-www-form-urlencoded,
//                               which is what most query-string builders use.
//
// Decoding is deliberately forgiving: a '+' is only treated as a space by
// decodeComponent, and a stray '%' that is not followed by two hex digits is
// passed through literally instead of throwing. That mirrors how browsers
// handle malformed input in the wild.

const HEX = '0123456789ABCDEF';

// Characters that never need escaping. This is the WHATWG "unreserved" set.
function isUnreserved(code) {
  return (
    (code >= 0x41 && code <= 0x5a) || // A-Z
    (code >= 0x61 && code <= 0x7a) || // a-z
    (code >= 0x30 && code <= 0x39) || // 0-9
    code === 0x2d || // -
    code === 0x2e || // .
    code === 0x5f || // _
    code === 0x7e // ~
  );
}

// Decode a single hex digit, or return -1 for anything else.
function hexValue(code) {
  if (code >= 0x30 && code <= 0x39) return code - 0x30; // 0-9
  if (code >= 0x41 && code <= 0x46) return code - 0x41 + 10; // A-F
  if (code >= 0x61 && code <= 0x66) return code - 0x61 + 10; // a-f
  return -1;
}

// Encode a string to its percent-escaped form.
//
// `spaceAsPlus` controls whether U+0020 becomes '+' (form encoding) or '%20'
// (strict encoding). We encode the UTF-8 bytes of the input, not the UTF-16
// code units, so astral characters such as emoji round-trip correctly.
export function encode(input, spaceAsPlus = false) {
  if (typeof input !== 'string') {
    throw new TypeError('encode expects a string');
  }

  const bytes = new TextEncoder().encode(input);
  let out = '';

  for (let i = 0; i < bytes.length; i++) {
    const byte = bytes[i];

    if (byte === 0x20 && spaceAsPlus) {
      out += '+';
      continue;
    }

    if (isUnreserved(byte)) {
      out += String.fromCharCode(byte);
      continue;
    }

    out += '%';
    out += HEX[(byte >> 4) & 0x0f];
    out += HEX[byte & 0x0f];
  }

  return out;
}

// Decode a percent-escaped string back to text.
//
// Malformed escapes are left as-is rather than rejected: a lone '%' or a
// '%' followed by non-hex characters is copied through. This keeps the
// function total, which matters when the input comes from user-controlled
// query strings.
export function decode(input, plusAsSpace = false) {
  if (typeof input !== 'string') {
    throw new TypeError('decode expects a string');
  }

  const bytes = [];

  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);

    if (ch === 0x2b && plusAsSpace) {
      bytes.push(0x20);
      continue;
    }

    if (ch === 0x25 && i + 2 < input.length) {
      const hi = hexValue(input.charCodeAt(i + 1));
      const lo = hexValue(input.charCodeAt(i + 2));

      if (hi !== -1 && lo !== -1) {
        bytes.push((hi << 4) | lo);
        i += 2;
        continue;
      }
    }

    // Not a valid escape. Encode the code point as UTF-8 so that any
    // non-ASCII characters that slipped through are still represented as
    // bytes for the decoder below.
    const encoded = new TextEncoder().encode(input[i]);
    for (let j = 0; j < encoded.length; j++) {
      bytes.push(encoded[j]);
    }
  }

  return new TextDecoder('utf-8', { fatal: false }).decode(Uint8Array.from(bytes));
}

// Form-style component encoding. Spaces become '+'.
export function encodeComponent(input) {
  return encode(input, true);
}

// Form-style component encoding. Spaces become '+'.
export function encodeFormComponent(input) {
  return encode(input, true);
}

// Form-style component decoding. '+' becomes a space.
export function decodeComponent(input) {
  return decode(input, true);
}

// Form-style component decoding. '+' becomes a space.
export function decodeFormComponent(input) {
  return decode(input, true);
}
