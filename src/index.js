// Public entry point for tiny-percent-encoding.
//
// Everything users are expected to touch is re-exported here so that a
// single import specifier is enough. The implementation lives in core.js so
// that this file stays a stable, easy-to-read surface.

export { encode, decode, encodeComponent, decodeComponent } from './core.js';
