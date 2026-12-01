import { foldedFrequency, wave, examples, challenges } from './model.mjs'

const $ = id => document.getElementById(id)
const source = $('frequency')
const sample = $('rate')
const canvas = $('scope')
const context = canvas.getContext('2d')
const duration = 0.025
let audio
let playing
let questionIndex = 0

function settings() {
  const frequency = source.valueAsNumber
  const rate = sample.valueAsNumber
  return { frequency, rate, folded: foldedFrequency(frequency, rate) }
}

function draw() {
  const { frequency, rate, folded } = settings()
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  const scale = window.devicePixelRatio || 1
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  context.setTransform(scale, 0, 0, scale, 0, 0)
  const left = 18
  const right = width - 21
  const mid = (height - 15) / 2
  const extent = mid - 20
  const x = time => left + (time / duration) * (right - left)
  const y = amplitude => mid - extent * amplitude

  context.strokeStyle = '#303847'
  context.lineWidth = 1
  context.fillStyle = '#acbacd'
  context.font = '11px system-ui'
  context.textAlign = 'center'
  for (let tick = 0; tick <= 5; tick++) {
    const column = x(tick * 0.005)
    context.beginPath()
    context.moveTo(column, 10)
    context.lineTo(column, height - 24)
    context.stroke()
    context.fillText(tick === 5 ? '25 ms' : String(tick * 5), column, height - 9)
  }
  context.beginPath()
  context.moveTo(left, mid)
  context.lineTo(right, mid)
  context.stroke()

  function curve(hertz, color, dashed) {
    context.strokeStyle = color
    context.lineWidth = 2
    context.setLineDash(dashed ? [5, 4] : [])
    context.beginPath()
    for (let step = 0; step <= 600; step++) {
      const time = step * duration / 600
      const heightAtTime = y(wave(hertz, time))
      if (step === 0) context.moveTo(x(time), heightAtTime)
      else context.lineTo(x(time), heightAtTime)
    }
    context.stroke()
    context.setLineDash([])
  }
  curve(frequency, '#9faeff', false)
  curve(folded, '#ffcb76', true)
  context.fillStyle = '#f5f4ec'
  for (let index = 0; index <= Math.floor(duration * rate); index++) {
    const time = index / rate
    context.beginPath()
    context.arc(x(time), y(wave(frequency, time)), 3, 0, 2 * Math.PI)
    context.fill()
  }
}

function update() {
  const { frequency, rate, folded } = settings()
  $('frequency-value').value = `${frequency} Hz`
  $('rate-value').value = `${rate} samples/s`
  $('folded').textContent = `${folded} Hz`
  $('nyquist').textContent = `${rate / 2} Hz`
  for (const [index, button] of [...$('examples').children].entries()) {
    button.setAttribute('aria-pressed', examples[index].frequency === frequency && examples[index].rate === rate)
  }
  $('explanation').textContent = folded === 0
    ? `Every sample falls at the same point on the wave. The ${frequency} Hz source looks like a constant (0 Hz).`
    : frequency > rate / 2
      ? `The ${frequency} Hz source and ${folded} Hz recovered wave pass through the same white dots. The samples alone cannot distinguish them.`
      : frequency === rate / 2
        ? `At half the sample rate, this zero-phase cosine alternates between its highest and lowest points.`
        : `The source sits below half the sample rate, so the source and recovered frequencies match.`
  $('audio-status').textContent = folded === 0
    ? 'A constant has no audible pitch.'
    : 'Each tone plays for under one second.'
  $('hear-fold').disabled = folded === 0
  draw()
}

async function playTone(frequency, label) {
  const Constructor = window.AudioContext || window.webkitAudioContext
  if (!Constructor) {
    $('audio-status').textContent = 'Audio playback is unavailable in this browser.'
    return
  }
  try {
    audio ??= new Constructor()
    await audio.resume()
    playing?.stop()
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    playing = oscillator
    const now = audio.currentTime
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.055, now + 0.025)
    gain.gain.setValueAtTime(0.055, now + 0.57)
    gain.gain.linearRampToValueAtTime(0, now + 0.68)
    oscillator.connect(gain)
    gain.connect(audio.destination)
    oscillator.start(now)
    oscillator.stop(now + 0.7)
    oscillator.onended = () => {
      oscillator.disconnect()
      gain.disconnect()
      if (playing === oscillator) playing = null
    }
    $('audio-status').textContent = `Playing ${label} · ${frequency} Hz`
  } catch {
    $('audio-status').textContent = 'The browser could not play the tone.'
  }
}

function showQuestion() {
  const { frequency, rate, options } = challenges[questionIndex]
  $('question').textContent = `${frequency} Hz at ${rate} samples/s. What frequency will the samples recover?`
  $('answer').textContent = 'Choose the frequency that leaves the same samples.'
  delete $('answer').dataset.result
  $('next').hidden = true
  $('choices').replaceChildren()
  for (const option of options) {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = `${option} Hz`
    button.onclick = () => {
      const solution = foldedFrequency(frequency, rate)
      source.value = frequency
      sample.value = rate
      update()
      $('answer').dataset.result = option === solution ? 'correct' : 'incorrect'
      $('answer').textContent = `${option === solution ? 'Correct.' : `The answer is ${solution} Hz.`} The graph now shows why.`
      $('next').hidden = false
      $('next').focus()
      for (const choice of $('choices').children) choice.disabled = true
    }
    $('choices').append(button)
  }
}

for (const example of examples) {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = example.name
  button.onclick = () => {
    source.value = example.frequency
    sample.value = example.rate
    update()
  }
  $('examples').append(button)
}
source.addEventListener('input', update)
sample.addEventListener('input', update)
$('hear-source').onclick = () => void playTone(settings().frequency, 'source tone')
$('hear-fold').onclick = () => void playTone(settings().folded, 'recovered tone')
$('next').onclick = () => {
  questionIndex = (questionIndex + 1) % challenges.length
  showQuestion()
  $('choices').firstElementChild.focus()
}
new ResizeObserver(draw).observe(canvas)
update()
showQuestion()
