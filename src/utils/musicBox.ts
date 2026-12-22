/**
 * Instrumental Piano, Warm Strings & Expressive Flute rendition of "Vaa Senthaazhini" (Adiyae)
 * Key of D Major (D -> A -> Bm -> G -> Em -> A), featuring concert-hall stereo reverb
 * and subtle vocal-inspired glide ornaments.
 *
 * Plays automatically whenever public/assets/vaa-senthaazhini.mp3 (or a custom uploaded file) is not present.
 */

interface MelodyBeat {
  wait: number
  strings?: number[]
  arp?: number
  lead?: number
  glideFrom?: number
  dur?: number
  vel?: number
}

// D Major: D4=62 E4=64 F#4=66 G4=67 A4=69 B4=71 C#5=73 | D5=74 E5=76 F#5=78 G5=79 A5=81 B5=83 C#6=85 D6=86
// Opens directly from "Odum neram niruthi, Aayul rega thiruthi..." flowing into "Vaa Senthaazhini..."
const VAA_SENTHAAZHINI_SCORE: MelodyBeat[] = [
  // "Odum neram niruthi..." (D -> A)
  { wait: 0.45, strings: [62, 66, 69], arp: 50, lead: 74, dur: 0.6, vel: 0.85 },
  { wait: 0.45, arp: 57, lead: 78, glideFrom: 76, dur: 0.6, vel: 0.88 },
  { wait: 0.5, arp: 62, lead: 79, dur: 0.65, vel: 0.9 },
  { wait: 0.55, arp: 66, lead: 81, dur: 0.75, vel: 0.92 },
  { wait: 0.85, strings: [57, 61, 64, 69], arp: 45, lead: 81, dur: 1.05, vel: 0.88 },

  // "Aayul rega thiruthi..." (Bm -> G)
  { wait: 0.45, strings: [59, 62, 66], arp: 47, lead: 74, dur: 0.6, vel: 0.84 },
  { wait: 0.45, arp: 54, lead: 78, glideFrom: 76, dur: 0.6, vel: 0.88 },
  { wait: 0.5, arp: 59, lead: 79, dur: 0.65, vel: 0.9 },
  { wait: 0.55, arp: 62, lead: 81, dur: 0.75, vel: 0.92 },
  { wait: 0.85, strings: [55, 59, 62, 66], arp: 43, lead: 81, dur: 1.05, vel: 0.88 },

  // "Kaadhal seiven kadathi..." (D -> A)
  { wait: 0.5, strings: [62, 66, 69], arp: 50, lead: 83, dur: 0.7, vel: 0.92 },
  { wait: 0.5, arp: 57, lead: 85, dur: 0.7, vel: 0.94 },
  { wait: 0.6, arp: 62, lead: 86, glideFrom: 85, dur: 0.85, vel: 0.98 },
  { wait: 0.85, strings: [57, 61, 64], arp: 45, lead: 86, dur: 1.05, vel: 0.94 },

  // "Un oruthi nerukkam..." (Bm -> G)
  { wait: 0.5, strings: [59, 62, 66], arp: 47, lead: 81, dur: 0.65, vel: 0.88 },
  { wait: 0.5, arp: 54, lead: 83, dur: 0.65, vel: 0.9 },
  { wait: 0.5, arp: 59, lead: 85, dur: 0.7, vel: 0.94 },
  { wait: 0.5, arp: 62, lead: 83, dur: 0.65, vel: 0.88 },
  { wait: 0.8, strings: [55, 59, 62, 66], arp: 43, lead: 81, dur: 0.95, vel: 0.86 },

  // "Erappu varaikkum..." (Em -> A -> soaring into Chorus)
  { wait: 0.45, strings: [52, 55, 59, 62], arp: 40, lead: 79, dur: 0.6, vel: 0.84 },
  { wait: 0.45, arp: 47, lead: 81, dur: 0.65, vel: 0.88 },
  { wait: 0.5, arp: 52, lead: 78, glideFrom: 79, dur: 0.7, vel: 0.86 },
  { wait: 0.5, strings: [57, 61, 64, 67], arp: 45, lead: 76, dur: 0.7, vel: 0.82 },
  { wait: 1.05, arp: 57, lead: 74, dur: 1.25, vel: 0.82 },

  // CHORUS 1: "Vaa Senthaazhini, unna thedi naan inga odi vanthen" (D -> A -> Bm -> G)
  { wait: 0.6, strings: [62, 66, 69, 74], arp: 50, lead: 81, dur: 0.85, vel: 0.94 },
  { wait: 0.65, arp: 57, lead: 86, glideFrom: 85, dur: 0.95, vel: 0.98 },
  { wait: 0.5, arp: 62, lead: 85, dur: 0.75, vel: 0.9 },
  { wait: 0.5, arp: 66, lead: 83, dur: 0.75, vel: 0.88 },
  { wait: 0.7, strings: [57, 61, 64, 69], arp: 45, lead: 81, dur: 0.95, vel: 0.88 },
  { wait: 0.45, arp: 52, lead: 79, dur: 0.6, vel: 0.82 },
  { wait: 0.45, lead: 78, dur: 0.6, vel: 0.82 },
  { wait: 0.45, arp: 57, lead: 76, dur: 0.6, vel: 0.8 },
  { wait: 0.45, strings: [59, 62, 66, 69], arp: 47, lead: 78, dur: 0.6, vel: 0.84 },
  { wait: 0.5, arp: 54, lead: 79, dur: 0.65, vel: 0.86 },
  { wait: 1.0, arp: 59, lead: 81, dur: 1.25, vel: 0.9 },

  // CHORUS 2: "Vaa Senthaazhini, unakkaaga en ulagam thaandi vanthen" (D -> A -> G -> D)
  { wait: 0.6, strings: [62, 66, 69, 74], arp: 50, lead: 81, dur: 0.85, vel: 0.92 },
  { wait: 0.65, arp: 57, lead: 86, glideFrom: 85, dur: 0.95, vel: 0.98 },
  { wait: 0.5, arp: 62, lead: 85, dur: 0.75, vel: 0.9 },
  { wait: 0.5, arp: 66, lead: 83, dur: 0.75, vel: 0.88 },
  { wait: 0.7, strings: [57, 61, 64, 69], arp: 45, lead: 81, dur: 0.9, vel: 0.88 },
  { wait: 0.45, arp: 52, lead: 79, dur: 0.6, vel: 0.84 },
  { wait: 0.45, lead: 78, dur: 0.6, vel: 0.82 },
  { wait: 0.5, strings: [55, 59, 62, 66], arp: 43, lead: 76, dur: 0.65, vel: 0.82 },
  { wait: 0.5, arp: 50, lead: 74, dur: 0.7, vel: 0.8 },
  { wait: 0.5, arp: 55, lead: 73, dur: 0.65, vel: 0.78 },
  { wait: 1.4, strings: [62, 66, 69], arp: 50, lead: 74, dur: 1.75, vel: 0.88 },
]

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

function createHallImpulse(
  ctx: AudioContext,
  seconds = 2.4,
  decay = 3.0,
): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds)
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate)

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch)
    let lp = 0
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay)
      const white = Math.random() * 2 - 1
      lp = lp * 0.72 + white * 0.28
      data[i] = lp * env
    }
  }
  return impulse
}

class VaaSenthaazhiniSynth {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private dryBus: GainNode | null = null
  private reverbBus: AudioNode | null = null
  private timer: number | null = null
  private playing = false
  private step = 0

  private ensureGraph(): AudioContext | null {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null

    if (!this.ctx) {
      const ctx = new AudioCtx()
      const master = ctx.createGain()
      master.gain.value = 0.85
      master.connect(ctx.destination)

      const dry = ctx.createGain()
      dry.gain.value = 0.74
      dry.connect(master)

      const convolver = ctx.createConvolver()
      convolver.buffer = createHallImpulse(ctx, 2.4, 3.0)

      const reverbTone = ctx.createBiquadFilter()
      reverbTone.type = 'lowpass'
      reverbTone.frequency.value = 1850

      const reverbWet = ctx.createGain()
      reverbWet.gain.value = 0.4

      convolver.connect(reverbTone)
      reverbTone.connect(reverbWet)
      reverbWet.connect(master)

      const input = ctx.createGain()
      input.connect(dry)
      input.connect(convolver)

      this.ctx = ctx
      this.masterGain = master
      this.dryBus = input
      this.reverbBus = convolver
    }

    return this.ctx
  }

  start(): boolean {
    if (this.playing) return true
    const ctx = this.ensureGraph()
    if (!ctx) return false

    if (ctx.state === 'suspended') {
      void ctx.resume()
    }
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.85, ctx.currentTime, 0.16)
    }

    this.playing = true
    this.scheduleNext()
    return ctx.state === 'running'
  }

  resume(): void {
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
  }

  stop(): void {
    this.playing = false
    if (this.timer !== null) {
      window.clearTimeout(this.timer)
      this.timer = null
    }
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.1)
    }
  }

  private scheduleNext(): void {
    if (!this.playing || !this.ctx || !this.dryBus) return

    const evt = VAA_SENTHAAZHINI_SCORE[this.step % VAA_SENTHAAZHINI_SCORE.length]
    if (evt.strings) {
      this.playStrings(evt.strings)
    }
    if (typeof evt.arp === 'number') {
      this.playPiano(midiToFreq(evt.arp), 1.35, 0.032, 1150)
    }
    if (typeof evt.lead === 'number') {
      this.playExpressiveFluteLead(
        midiToFreq(evt.lead),
        evt.glideFrom ? midiToFreq(evt.glideFrom) : undefined,
        evt.dur ?? 0.85,
        evt.vel ?? 0.85,
      )
    }

    this.step = (this.step + 1) % VAA_SENTHAAZHINI_SCORE.length
    const beatMs = 560
    this.timer = window.setTimeout(() => this.scheduleNext(), evt.wait * beatMs)
  }

  private playStrings(notes: number[]): void {
    const ctx = this.ctx
    const out = this.reverbBus ?? this.dryBus
    if (!ctx || !out) return
    const now = ctx.currentTime

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(460, now)
    filter.frequency.linearRampToValueAtTime(800, now + 1.1)
    filter.frequency.exponentialRampToValueAtTime(480, now + 3.1)
    filter.connect(out)

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(0.015, now + 0.85)
    env.gain.exponentialRampToValueAtTime(0.0001, now + 3.3)
    env.connect(filter)

    notes.forEach((midi, idx) => {
      const f = midiToFreq(midi)
      ;[-5, 5].forEach((detune) => {
        const osc = ctx.createOscillator()
        osc.type = idx === 0 ? 'triangle' : 'sawtooth'
        osc.frequency.setValueAtTime(f, now)
        osc.detune.setValueAtTime(detune, now)
        osc.connect(env)
        osc.start(now)
        osc.stop(now + 3.4)
      })
    })
  }

  private playPiano(
    freq: number,
    dur: number,
    peakGain: number,
    maxCutoff: number,
  ): void {
    const ctx = this.ctx
    const out = this.dryBus
    if (!ctx || !out) return
    const now = ctx.currentTime

    const toneFilter = ctx.createBiquadFilter()
    toneFilter.type = 'lowpass'
    toneFilter.frequency.setValueAtTime(maxCutoff, now)
    toneFilter.frequency.exponentialRampToValueAtTime(340, now + dur + 0.25)
    toneFilter.connect(out)

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(peakGain, now + 0.014)
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.45)
    env.connect(toneFilter)

    const oscA = ctx.createOscillator()
    oscA.type = 'triangle'
    oscA.frequency.setValueAtTime(freq, now)
    oscA.detune.setValueAtTime(-2, now)

    const oscB = ctx.createOscillator()
    oscB.type = 'sine'
    oscB.frequency.setValueAtTime(freq, now)
    oscB.detune.setValueAtTime(2, now)

    oscA.connect(env)
    oscB.connect(env)
    oscA.start(now)
    oscB.start(now)
    oscA.stop(now + dur + 0.5)
    oscB.stop(now + dur + 0.5)
  }

  private playExpressiveFluteLead(
    freq: number,
    glideFromFreq: number | undefined,
    dur: number,
    vel: number,
  ): void {
    const ctx = this.ctx
    const out = this.dryBus
    if (!ctx || !out) return
    const now = ctx.currentTime

    const toneFilter = ctx.createBiquadFilter()
    toneFilter.type = 'lowpass'
    toneFilter.frequency.setValueAtTime(2200, now)
    toneFilter.frequency.exponentialRampToValueAtTime(880, now + dur + 0.25)
    toneFilter.connect(out)

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(0.068 * vel, now + 0.045)
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.42)
    env.connect(toneFilter)

    // Gentle vocal/bansuri vibrato
    const vibrato = ctx.createOscillator()
    vibrato.type = 'sine'
    vibrato.frequency.value = 5.2
    const vibDepth = ctx.createGain()
    vibDepth.gain.setValueAtTime(0, now)
    vibDepth.gain.linearRampToValueAtTime(8, now + 0.22)
    vibrato.connect(vibDepth)

    const mainOsc = ctx.createOscillator()
    mainOsc.type = 'sine'

    const warmOsc = ctx.createOscillator()
    warmOsc.type = 'triangle'

    if (glideFromFreq) {
      mainOsc.frequency.setValueAtTime(glideFromFreq, now)
      mainOsc.frequency.exponentialRampToValueAtTime(freq, now + 0.09)
      warmOsc.frequency.setValueAtTime(glideFromFreq, now)
      warmOsc.frequency.exponentialRampToValueAtTime(freq, now + 0.09)
    } else {
      mainOsc.frequency.setValueAtTime(freq, now)
      warmOsc.frequency.setValueAtTime(freq, now)
    }

    vibDepth.connect(mainOsc.detune)
    vibDepth.connect(warmOsc.detune)

    const warmGain = ctx.createGain()
    warmGain.gain.value = 0.28

    mainOsc.connect(env)
    warmOsc.connect(warmGain)
    warmGain.connect(env)

    const stopAt = now + dur + 0.48
    vibrato.start(now)
    mainOsc.start(now)
    warmOsc.start(now)
    vibrato.stop(stopAt)
    mainOsc.stop(stopAt)
    warmOsc.stop(stopAt)
  }
}

export const musicBox = new VaaSenthaazhiniSynth()
