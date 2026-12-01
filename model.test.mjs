import assert from 'node:assert/strict'
import { test } from 'node:test'
import { foldedFrequency, wave, examples, challenges } from './model.mjs'

test('preserves a tone below Nyquist', () => assert.equal(foldedFrequency(220, 600), 220))
test('reflects a tone across Nyquist', () => assert.equal(foldedFrequency(440, 600), 160))
test('handles the Nyquist boundary and DC', () => {
  assert.equal(foldedFrequency(300, 600), 300)
  assert.equal(foldedFrequency(600, 600), 0)
})
test('folds repeatedly and stays in the first Nyquist band', () => {
  assert.equal(foldedFrequency(980, 200), 20)
  for (let rate = 200; rate <= 1000; rate += 10) {
    for (let frequency = 100; frequency <= 1000; frequency += 10) {
      const alias = foldedFrequency(frequency, rate)
      assert.ok(alias >= 0 && alias <= rate / 2)
    }
  }
})
test('source and reconstruction agree at every checked sample instant', () => {
  for (const { frequency, rate } of [...examples, ...challenges, { frequency: 980, rate: 200 }]) {
    for (let sample = 0; sample < 100; sample++) {
      const time = sample / rate
      assert.ok(Math.abs(wave(frequency, time) - wave(foldedFrequency(frequency, rate), time)) < 1e-11)
    }
  }
})
test('rejects invalid parameters', () => {
  for (const args of [[-1, 6], [3, 0], [NaN, 5], [4, Infinity]]) {
    assert.throws(() => foldedFrequency(...args), RangeError)
  }
})
