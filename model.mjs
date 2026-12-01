export function foldedFrequency(frequency, sampleRate) {
  if (!Number.isFinite(frequency) || frequency < 0 || !Number.isFinite(sampleRate) || sampleRate <= 0) {
    throw new RangeError('Use a nonnegative frequency and a positive sample rate.')
  }
  const remainder = frequency % sampleRate
  return Math.min(remainder, sampleRate - remainder)
}

export function wave(frequency, seconds) {
  return Math.cos(2 * Math.PI * frequency * seconds)
}

export const examples = [
  { name: 'Clear signal', frequency: 220, rate: 600 },
  { name: 'Folded tone', frequency: 440, rate: 600 },
  { name: 'Boundary', frequency: 300, rate: 600 },
  { name: 'Every sample matches', frequency: 600, rate: 600 }
]

export const challenges = [
  { frequency: 440, rate: 600, options: [440, 160, 300] },
  { frequency: 340, rate: 200, options: [140, 60, 100] },
  { frequency: 500, rate: 500, options: [250, 500, 0] }
]
