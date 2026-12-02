import test from 'node:test';
import assert from 'node:assert/strict';

import {
  encode,
  decode,
  encodeComponent,
  decodeComponent,
} from '../src/index.js';

test('encode leaves unreserved characters alone', () => {
  assert.equal(encode('abcXYZ019-._~'), 'abcXYZ019-._~');
});

test('encode escapes reserved characters', () => {
  assert.equal(encode('a b/c?d=e&f'), 'a%20b%2Fc%3Fd%3De%26f');
});

test('encode handles non-ASCII via UTF-8 bytes', () => {
  assert.equal(encode('caf\u00e9'), 'caf%C3%A9');
});

test('encode handles astral characters', () => {
  assert.equal(encode('\u{1F600}'), '%F0%9F%98%80');
});

test('encodeComponent turns spaces into plus signs', () => {
  assert.equal(encodeComponent('a b'), 'a+b');
});

test('encodeComponent still escapes a literal plus', () => {
  assert.equal(encodeComponent('a+b'), 'a%2Bb');
});

test('decode reverses encode', () => {
  const original = 'a b/c?d=e&f caf\u00e9 \u{1F600}';
  assert.equal(decode(encode(original)), original);
});

test('decode leaves malformed escapes in place', () => {
  assert.equal(decode('100%'), '100%');
  assert.equal(decode('%zz'), '%zz');
  assert.equal(decode('%2'), '%2');
});

test('decode does not treat plus as space by default', () => {
  assert.equal(decode('a+b'), 'a+b');
});

test('decodeComponent turns plus into space', () => {
  assert.equal(decodeComponent('a+b'), 'a b');
});

test('decodeComponent reverses encodeComponent', () => {
  const original = 'name=John Doe & city=M\u00fcnchen';
  assert.equal(decodeComponent(encodeComponent(original)), original);
});

test('decode accepts lowercase hex digits', () => {
  assert.equal(decode('%c3%a9'), '\u00e9');
});

test('encode rejects non-string input', () => {
  assert.throws(() => encode(42), TypeError);
});

test('decode rejects non-string input', () => {
  assert.throws(() => decode(null), TypeError);
});
