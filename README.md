# Wavefold

Wavefold is a browser lab for sampling and aliasing. Change an input tone or sample rate, then compare the source and recovered waves, hear their pitches, or solve one of three prediction questions.

The default example uses a 440 Hz cosine sampled 600 times per second. Its points are identical to those from a 160 Hz cosine at the same sample instants. Raise the sampling rate to resolve the source, or try a 600 Hz cosine at 600 samples per second to see why a changing signal can look constant.

## Run locally

With Python 3, run `python3 -m http.server 8765` in this directory and open `http://localhost:8765`. The app uses no external dependencies, accounts, API keys or data. Click Play to hear the Web Audio tones. The text and graph work with sound off.

Run `node --test model.test.mjs` with Node.js 20 or later.

## Model and limitations

The lab plots a zero-phase cosine and a second cosine at the aliased frequency. It computes the frequency modulo the sample rate and folds the result into the range from zero to half that rate. At integer sample instants, zero-phase cosines at these two frequencies have equal values up to numerical tolerance. Audio is synthesized for comparison at the displayed frequencies. This single-tone model omits analogue filtering, noise, quantization, and arbitrary waveform reconstruction. At the Nyquist boundary, phase matters for signals beyond the demonstration model.

## AI disclosure

Built with AI coding agents (OpenAI GPT-6.2 Sol via Codex, coordinated by Claude Opus 5.5) directed by Johan. Codex generated the prototype concept, implementation, interface, analytical checks, documentation, and demonstration materials. Wavefold itself performs deterministic calculations and runs entirely in the browser.

Submitted materials are intended for the Mathematics & Physics track of STEM For Tomorrow. Source is MIT licensed.

## Demo

[Open Wavefold](https://jo2234.github.io/wavefold/) or [watch the captioned walkthrough](https://jo2234.github.io/wavefold/demo.html). The walkthrough uses captures of the tested app and matching tone clips at the displayed frequencies.
