# tiny-percent-encoding

Encode and decode strings using byte-level percent escapes, with explicit
control over whether spaces become `%20` or `+`.

```js
import {
  encode,
  decode,
  encodeComponent,
  decodeComponent,
} from 'tiny-percent-encoding';

encode('a b/c');            // 'a%20b%2Fc'
decode('a%20b%2Fc');        // 'a b/c'

encodeComponent('a b');     // 'a+b'
decodeComponent('a+b');     // 'a b'
```

## Why this exists

Most projects reach for `encodeURIComponent`, which is fine until you need to
build an `application/x-www-form-urlencoded` body or a query string where
spaces are conventionally written as `+`. The standard library gives you no
way to ask for that form, and `URLSearchParams` drags in a whole URL parser.
This module exposes both conventions through four small functions so the
caller decides which one applies at each call site.

The trade-off is that this library does not attempt to parse URLs. It only
encodes and decodes individual components. If you need to build a full URL,
assemble it yourself from encoded parts.

## The awkward edge

Decoding is deliberately lenient. A `%` that is not followed by two hex
digits is emitted literally instead of throwing, because query strings in the
wild routinely contain stray percent signs. If you need strict validation,
check the input for `/%(?![0-9A-Fa-f]{2})/` before calling `decode`.

## API

- `encode(input)` — strict percent-encoding. Spaces become `%20`.
- `decode(input)` — inverse of `encode`. `+` stays a literal plus.
- `encodeComponent(input)` — form encoding. Spaces become `+`.
- `decodeComponent(input)` — inverse of `encodeComponent`. `+` becomes a space.

All four throw a `TypeError` if `input` is not a string.
