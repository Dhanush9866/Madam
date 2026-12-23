import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, Sparkles, Star } from 'lucide-react'
import UniverseCanvas from './components/three/UniverseCanvas'
import BirthdayCake3D from './components/three/BirthdayCake3D'
import IntroInvitationDoors from './components/IntroInvitationDoors'
import HeroBirthdayStage from './components/HeroBirthdayStage'
import Tilt3DCard from './components/Tilt3DCard'
import LetterEnvelope3D from './components/LetterEnvelope3D'
import CustomizeModal, { type CustomizeTab } from './components/CustomizeModal'
import PointerFingerHint from './components/PointerFingerHint'
import {
  DEFAULT_BIRTHDAY_DATE,
  DEFAULT_LETTER,
  DEFAULT_MEMORIES,
  DEFAULT_SONG_SRC,
  DEFAULT_SONG_START_SECONDS,
  type LetterConfig,
  type MemoryItem,
  type TypingSpeed,
} from './config/personalize'
import {
  deleteMediaAsset,
  loadCustomTextState,
  loadMediaAsset,
  saveCustomTextState,
  saveMediaAsset,
} from './utils/customStorage'
import { emitCelebration } from './utils/celebrationBus'
import { musicBox } from './utils/musicBox'

const wishes = [
  ['Keep shining', 'Never let the world dim how warm, kind, and wonderful you are.'],
  [
    'Keep laughing',
    'Especially at my jokes. Even the terrible ones. You signed up for this friendship, no refunds. 😂',
  ],
  [
    'Keep dreaming',
    'I hope 20 brings you unexpected happiness, bold adventures, and everything you wish for.',
  ],
]

export default function App() {
  const [entered, setEntered] = useState(false)
  const [giftOpening, setGiftOpening] = useState(false)
  const [musicOn, setMusicOn] = useState(false)
  const [candlesLit, setCandlesLit] = useState(true)
  const [showCakePhoto, setShowCakePhoto] = useState(false)
  const [wishMade, setWishMade] = useState(false)
  const [showLetter, setShowLetter] = useState(false)
  const [letterReplayNonce, setLetterReplayNonce] = useState(0)
  const cakeRevealTimerRef = useRef<number | null>(null)

  const initialText = useMemo(() => loadCustomTextState(), [])
  const [customMemories, setCustomMemories] = useState<Array<{
    label: string
    note: string
  }> | null>(initialText.customMemories)
  const [customLetter, setCustomLetter] = useState<LetterConfig | null>(
    initialText.customLetter,
  )
  const letterConfig = customLetter ?? DEFAULT_LETTER
  const [typingSpeed, setTypingSpeed] = useState<TypingSpeed>(initialText.typingSpeed)
  const [hideCustomizeUI, setHideCustomizeUI] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      if (params.get('edit') === '1') return false
      if (params.get('view') === 'gift') return true
    }
    return Boolean(initialText.hideCustomizeUI)
  })

  const [songUrl, setSongUrl] = useState<string | null>(null)
  const [songName, setSongName] = useState<string | null>(null)
  const [photoUrls, setPhotoUrls] = useState<Array<string | null>>(() =>
    DEFAULT_MEMORIES.map(() => null),
  )
  const [photoNames, setPhotoNames] = useState<Array<string | null>>(() =>
    DEFAULT_MEMORIES.map(() => null),
  )

  const [studioOpen, setStudioOpen] = useState(false)
  const [studioTab, setStudioTab] = useState<CustomizeTab>('song')

  const audioRef = useRef<HTMLAudioElement>(null)
  const cakeCardRef = useRef<HTMLDivElement>(null)
  const blownAtRef = useRef(0)
  const enterTimerRef = useRef<number | null>(null)
  const musicStartedRef = useRef(false)
  const userPausedRef = useRef(false)
  const soughtStartRef = useRef(false)
  const objectUrlsRef = useRef<{ song: string | null; photos: Array<string | null> }>({
    song: null,
    photos: DEFAULT_MEMORIES.map(() => null),
  })

  const startMusicDefault = useCallback(async () => {
    if (userPausedRef.current || musicStartedRef.current) return
    const audio = audioRef.current
    if (audio) {
      try {
        if (!soughtStartRef.current && Number.isFinite(audio.duration) && audio.duration > DEFAULT_SONG_START_SECONDS) {
          audio.currentTime = DEFAULT_SONG_START_SECONDS
          soughtStartRef.current = true
        }
        await audio.play()
        musicStartedRef.current = true
        setMusicOn(true)
        return
      } catch {
        // Fallback to instrumental rendition if MP3 isn't placed yet
      }
    }

    musicBox.start()
    musicBox.resume()
    musicStartedRef.current = true
    setMusicOn(true)
  }, [])

  // Hydrate custom song & 4 portrait photos from IndexedDB
  useEffect(() => {
    let active = true

    const hydrateMedia = async () => {
      const [savedSong, ...savedPhotos] = await Promise.all([
        loadMediaAsset('song'),
        ...DEFAULT_MEMORIES.map((_, idx) => loadMediaAsset(`photo-${idx}`)),
      ])
      if (!active) return

      if (savedSong) {
        const url = URL.createObjectURL(savedSong.blob)
        objectUrlsRef.current.song = url
        setSongUrl(url)
        setSongName(savedSong.name)
      }

      const nextUrls: Array<string | null> = DEFAULT_MEMORIES.map(() => null)
      const nextNames: Array<string | null> = DEFAULT_MEMORIES.map(() => null)

      savedPhotos.forEach((entry, idx) => {
        if (entry) {
          const url = URL.createObjectURL(entry.blob)
          objectUrlsRef.current.photos[idx] = url
          nextUrls[idx] = url
          nextNames[idx] = entry.name
        }
      })

      setPhotoUrls(nextUrls)
      setPhotoNames(nextNames)
    }

    void hydrateMedia()

    return () => {
      active = false
      musicBox.stop()
      if (enterTimerRef.current) window.clearTimeout(enterTimerRef.current)
      if (cakeRevealTimerRef.current) window.clearTimeout(cakeRevealTimerRef.current)
      if (objectUrlsRef.current.song) {
        URL.revokeObjectURL(objectUrlsRef.current.song)
      }
      objectUrlsRef.current.photos.forEach((u) => {
        if (u) URL.revokeObjectURL(u)
      })
    }
  }, [])

  // Auto-play Vaa Senthaazhini (MP3 if provided in public/assets or uploaded, else built-in instrumental)
  useEffect(() => {
    const attemptPlay = async () => {
      if (userPausedRef.current) return false
      if (audioRef.current) {
        try {
          if (audioRef.current.paused) {
            await audioRef.current.play()
          }
          musicBox.stop()
          musicStartedRef.current = true
          setMusicOn(true)
          return true
        } catch {
          // Wait for user gesture or fallback to instrumental
        }
      }
      return false
    }

    void attemptPlay()

    const onFirstGesture = () => {
      if (userPausedRef.current) return
      const audio = audioRef.current
      if (audio) {
        const playPromise = audio.play()
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              musicBox.stop()
              musicStartedRef.current = true
              setMusicOn(true)
            })
            .catch(() => {
              musicBox.start()
              musicBox.resume()
              musicStartedRef.current = true
              setMusicOn(true)
            })
        }
      } else {
        musicBox.start()
        musicBox.resume()
        musicStartedRef.current = true
        setMusicOn(true)
      }
      window.removeEventListener('pointerdown', onFirstGesture)
      window.removeEventListener('keydown', onFirstGesture)
      window.removeEventListener('touchstart', onFirstGesture)
    }

    window.addEventListener('pointerdown', onFirstGesture, { passive: true })
    window.addEventListener('keydown', onFirstGesture, { passive: true })
    window.addEventListener('touchstart', onFirstGesture, { passive: true })

    return () => {
      window.removeEventListener('pointerdown', onFirstGesture)
      window.removeEventListener('keydown', onFirstGesture)
      window.removeEventListener('touchstart', onFirstGesture)
    }
  }, [songUrl])

  useEffect(() => {
    saveCustomTextState({
      customMemories,
      customLetter,
      typingSpeed,
      hideCustomizeUI,
    })
  }, [customMemories, customLetter, typingSpeed, hideCustomizeUI])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.shiftKey && (e.key === 'E' || e.key === 'e')) {
        e.preventDefault()
        setHideCustomizeUI(false)
        setStudioOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const memories = useMemo<MemoryItem[]>(
    () =>
      DEFAULT_MEMORIES.map((def, idx) => ({
        image: photoUrls[idx] ?? def.image,
        label: customMemories?.[idx]?.label ?? def.label,
        note: customMemories?.[idx]?.note ?? def.note,
      })),
    [photoUrls, customMemories],
  )

  const toggleMusic = useCallback(async () => {
    const audio = audioRef.current
    if (musicOn) {
      userPausedRef.current = true
      audio?.pause()
      musicBox.stop()
      setMusicOn(false)
      return
    }

    userPausedRef.current = false
    if (audio) {
      try {
        if (!soughtStartRef.current && Number.isFinite(audio.duration) && audio.duration > DEFAULT_SONG_START_SECONDS) {
          audio.currentTime = DEFAULT_SONG_START_SECONDS
          soughtStartRef.current = true
        }
        await audio.play()
        musicStartedRef.current = true
        setMusicOn(true)
        return
      } catch {
        // Fallback to instrumental rendition
      }
    }

    musicBox.start()
    musicBox.resume()
    musicStartedRef.current = true
    setMusicOn(true)
  }, [musicOn])

  const handleUploadSong = async (file: File) => {
    await saveMediaAsset('song', file, file.name)
    if (objectUrlsRef.current.song) {
      URL.revokeObjectURL(objectUrlsRef.current.song)
    }
    const nextUrl = URL.createObjectURL(file)
    objectUrlsRef.current.song = nextUrl
    userPausedRef.current = false
    setSongUrl(nextUrl)
    setSongName(file.name)

    const audio = audioRef.current
    if (audio) {
      musicBox.stop()
      audio.src = nextUrl
      audio.load()
      try {
        await audio.play()
        musicStartedRef.current = true
        setMusicOn(true)
      } catch {
        setMusicOn(false)
      }
    }
  }

  const handleResetSong = async () => {
    await deleteMediaAsset('song')
    if (objectUrlsRef.current.song) {
      URL.revokeObjectURL(objectUrlsRef.current.song)
      objectUrlsRef.current.song = null
    }
    setSongUrl(null)
    setSongName(null)
    userPausedRef.current = false
    musicStartedRef.current = false
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.src = DEFAULT_SONG_SRC
      audioRef.current.load()
    }
    musicBox.stop()
    void startMusicDefault()
  }

  const handleUploadPhoto = async (index: number, file: File) => {
    await saveMediaAsset(`photo-${index}`, file, file.name)
    const oldUrl = objectUrlsRef.current.photos[index]
    if (oldUrl) URL.revokeObjectURL(oldUrl)

    const nextUrl = URL.createObjectURL(file)
    objectUrlsRef.current.photos[index] = nextUrl
    setPhotoUrls((prev) => prev.map((u, i) => (i === index ? nextUrl : u)))
    setPhotoNames((prev) => prev.map((n, i) => (i === index ? file.name : n)))
  }

  const handleResetPhoto = async (index: number) => {
    await deleteMediaAsset(`photo-${index}`)
    const oldUrl = objectUrlsRef.current.photos[index]
    if (oldUrl) {
      URL.revokeObjectURL(oldUrl)
      objectUrlsRef.current.photos[index] = null
    }
    setPhotoUrls((prev) => prev.map((u, i) => (i === index ? null : u)))
    setPhotoNames((prev) => prev.map((n, i) => (i === index ? null : n)))
  }

  const handleUpdateMemoryText = (index: number, label: string, note: string) => {
    setCustomMemories((prev) => {
      const base =
        prev ?? DEFAULT_MEMORIES.map((m) => ({ label: m.label, note: m.note }))
      return base.map((item, i) => (i === index ? { label, note } : item))
    })
  }

  const handleUpdateLetter = (nextLetter: LetterConfig, nextSpeed: TypingSpeed) => {
    setCustomLetter(nextLetter)
    setTypingSpeed(nextSpeed)
  }

  const handleResetAllText = () => {
    setCustomMemories(null)
    setCustomLetter(null)
    setTypingSpeed('natural')
  }

  const handleTestTypingLetter = () => {
    setStudioOpen(false)
    setEntered(true)
    setShowLetter(true)
    setLetterReplayNonce((n) => n + 1)
    window.setTimeout(() => {
      document.getElementById('letter')?.scrollIntoView({ behavior: 'smooth' })
    }, 140)
  }

  const triggerEnter = () => {
    if (giftOpening) return
    setGiftOpening(true)
    void startMusicDefault()

    enterTimerRef.current = window.setTimeout(() => {
      setEntered(true)
      window.setTimeout(() => {
        document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' })
      }, 160)
    }, 720)
  }

  const triggerCakeBlowOut = (clientX: number, clientY: number) => {
    if (!candlesLit) return
    blownAtRef.current = performance.now()
    setCandlesLit(false)
    setWishMade(true)
    emitCelebration('wish', clientX, clientY)
    if (cakeRevealTimerRef.current) window.clearTimeout(cakeRevealTimerRef.current)
    // Let all 6 candle flames sweep out smoothly & smoke curl up before crossfading to the photo
    cakeRevealTimerRef.current = window.setTimeout(() => {
      setShowCakePhoto(true)
    }, 1500)
  }

  const handleCakeInteraction = (clientX: number, clientY: number) => {
    triggerCakeBlowOut(clientX, clientY)
  }

  const handleWishButton = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (candlesLit) {
      triggerCakeBlowOut(e.clientX, e.clientY)
    } else {
      document.getElementById('wishes')?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  // Automatically relight candles & reset back to 3D cake when user scrolls away from the cake card
  useEffect(() => {
    if (candlesLit) return

    const onScroll = () => {
      if (performance.now() - blownAtRef.current < 700) return
      const card = cakeCardRef.current
      if (!card) return
      const rect = card.getBoundingClientRect()
      const vh = window.innerHeight
      if (rect.top >= vh + 20 || rect.bottom <= -20) {
        if (cakeRevealTimerRef.current) window.clearTimeout(cakeRevealTimerRef.current)
        setShowCakePhoto(false)
        setCandlesLit(true)
        setWishMade(false)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [candlesLit])

  const launchPartyCelebration = (e: React.MouseEvent<HTMLButtonElement>) => {
    emitCelebration('firework', e.clientX, e.clientY)
    window.setTimeout(
      () => emitCelebration('firework', window.innerWidth * 0.25, window.innerHeight * 0.3),
      240,
    )
    window.setTimeout(
      () => emitCelebration('firework', window.innerWidth * 0.75, window.innerHeight * 0.28),
      480,
    )
  }

  return (
    <main>
      <audio
        ref={audioRef}
        src={songUrl ?? DEFAULT_SONG_SRC}
        loop
        preload="auto"
        onLoadedMetadata={(e) => {
          const el = e.currentTarget
          if (!soughtStartRef.current && el.duration > DEFAULT_SONG_START_SECONDS) {
            el.currentTime = DEFAULT_SONG_START_SECONDS
            soughtStartRef.current = true
          }
        }}
      />
      <UniverseCanvas />
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <a className="brand" href="#home">
          <span className="brand-mark">🎈</span> happy 20th · sravani
        </a>
      </header>

      <AnimatePresence>
        {!entered && (
          <IntroInvitationDoors opening={giftOpening} onOpen={triggerEnter} />
        )}
      </AnimatePresence>

      <HeroBirthdayStage memories={memories} />

      <section id="celebrate" className="celebrate section-wrap">
        <div className="wishes-left-col">
          <div className="section-heading">
            <p className="eyebrow">
              CHAPTER 01 · {DEFAULT_BIRTHDAY_DATE.toUpperCase()} · TURNING 20
            </p>
            <h2>
              Happy 20th,
              <br />
              <em>Sravani.</em>
            </h2>
            <p>
              Close your eyes, make your biggest 20th birthday wish, and blow out the candles on
              your cake.
            </p>
          </div>

          <Tilt3DCard
            className="wishes-keepsake-card celebrate-keepsake-card"
            baseRotateZ={2}
            maxTilt={11}
          >
            <div className="cake-polaroid-tape" aria-hidden="true" />
            <div className="wishes-keepsake-photo depth-layer-mid">
              <img
                src="/assets/celebrate-balloon-memories.jpg"
                alt="Sravani smiling while admiring hanging polaroid memories with purple and white balloons"
              />
              <button
                type="button"
                className="photo-heart depth-layer-front"
                aria-label="Send birthday heart"
                onClick={(e) => emitCelebration('heart', e.clientX, e.clientY)}
              >
                ♡
              </button>
            </div>
            <p className="wishes-keepsake-caption depth-layer-low">
              Every hanging memory glowing in warmth ♡
            </p>
          </Tilt3DCard>
        </div>

        <motion.div
          ref={cakeCardRef}
          className="cake-card"
          initial={{ opacity: 0, y: 38, rotateX: 10 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="cake-glow" />
          <div className="cake-reveal-stage">
            {!entered ? (
              <div className="cake-3d-stage" aria-hidden="true" />
            ) : (
              <>
                {/* Photo layer sitting behind the cake, pulled out as the cake slides right */}
                <motion.div
                  className={`cake-layer-photo ${showCakePhoto ? 'is-revealed' : ''}`}
                  initial={false}
                  animate={{
                    x: showCakePhoto ? '0%' : '-22%',
                    opacity: showCakePhoto ? 1 : 0,
                    scale: showCakePhoto ? 1 : 0.86,
                    rotate: showCakePhoto ? 0 : -4,
                  }}
                  transition={{
                    duration: showCakePhoto ? 0.98 : 0.35,
                    delay: showCakePhoto ? 0.14 : 0,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  aria-hidden={!showCakePhoto}
                >
                  <div className="cake-photo-reveal">
                    <Tilt3DCard className="cake-polaroid-card" maxTilt={11}>
                      <div className="cake-polaroid-tape" aria-hidden="true" />
                      <div className="cake-polaroid-image-wrap depth-layer-mid">
                        <img
                          src="/assets/cake-wish-memory.jpg"
                          alt="Sravani celebrating with her birthday cake"
                        />
                      </div>
                      <div className="cake-polaroid-tag depth-layer-front">
                        <span>✿ 20th Wish Moment · Sravani ♡</span>
                      </div>
                    </Tilt3DCard>
                  </div>
                </motion.div>

                {/* 3D Cake layer in front: candles blow out, then slides away to the right */}
                <motion.div
                  className={`cake-layer-cake ${showCakePhoto ? 'is-aside' : ''}`}
                  initial={false}
                  animate={{
                    x: showCakePhoto ? '105%' : '0%',
                    opacity: showCakePhoto ? 0 : 1,
                    scale: showCakePhoto ? 0.84 : 1,
                    rotateY: showCakePhoto ? 18 : 0,
                  }}
                  transition={{
                    duration: showCakePhoto ? 0.95 : 0.4,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  aria-hidden={showCakePhoto}
                >
                  <BirthdayCake3D
                    candlesLit={candlesLit}
                    paused={showCakePhoto}
                    onCakeClick={handleCakeInteraction}
                  />
                </motion.div>
              </>
            )}
          </div>
          <div className="cake-stars">✦　20　✦</div>
          <h3>{candlesLit ? 'Make a wish, Sravani.' : 'Happy 20th, Sravani!'}</h3>
          <p>
            {candlesLit
              ? 'Think of something wonderful for year 20. And yes, wishing for unlimited snacks still counts.'
              : 'Wish made! Look at that brightest birthday smile. ♡'}
          </p>
          <div className="cake-actions">
            <span className="cta-pointer-wrap">
              <button className="outline-button" onClick={handleWishButton}>
                {candlesLit ? 'Blow out candles' : wishMade ? 'Read wishes' : 'Wish made'}{' '}
                <Heart size={15} />
              </button>
              <PointerFingerHint visible={candlesLit} />
            </span>
          </div>
        </motion.div>
      </section>

      <section id="wishes" className="wishes section-wrap">
        <div className="wishes-left-col">
          <div className="section-heading">
            <p className="eyebrow">CHAPTER 02 · FOR YEAR 20</p>
            <h2>
              Little things I
              <br />
              <em>wish for you.</em>
            </h2>
          </div>

          <Tilt3DCard className="wishes-keepsake-card" baseRotateZ={-2} maxTilt={11}>
            <div className="cake-polaroid-tape" aria-hidden="true" />
            <div className="wishes-keepsake-photo depth-layer-mid">
              <img
                src="/assets/wishes-keepsake.jpg"
                alt="Sravani making a heart with birthday balloons"
              />
              <button
                type="button"
                className="photo-heart depth-layer-front"
                aria-label="Send birthday heart"
                onClick={(e) => emitCelebration('heart', e.clientX, e.clientY)}
              >
                ♡
              </button>
            </div>
            <p className="wishes-keepsake-caption depth-layer-low">
              Sending you a heart full of 20th wishes ♡
            </p>
          </Tilt3DCard>
        </div>

        <div className="wish-grid">
          {wishes.map(([title, body], i) => (
            <Tilt3DCard key={title} className="wish-card" delay={i * 0.12} maxTilt={11}>
              <span className="wish-number depth-layer-low">0{i + 1}</span>
              <div className="wish-star-3d depth-layer-front">
                <Star size={19} />
              </div>
              <h3 className="depth-layer-mid">{title}</h3>
              <p className="depth-layer-low">{body}</p>
            </Tilt3DCard>
          ))}
        </div>
      </section>

      <section id="letter" className="letter-section section-wrap">
        <LetterEnvelope3D
          open={showLetter}
          onToggle={() => setShowLetter((v) => !v)}
          onClose={() => setShowLetter(false)}
          letter={letterConfig}
          typingSpeed={typingSpeed}
          replayNonce={letterReplayNonce}
        />
      </section>

      <footer className="footer section-wrap">
        <div className="footer-keepsake-stage">
          <motion.span
            className="footer-float-balloon fb-left balloon-lilac"
            animate={{ y: [0, -10, 0], rotate: [-4, 4, -4] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            aria-hidden="true"
          >
            <span className="balloon-shine" />
          </motion.span>

          <Tilt3DCard className="footer-arch-card" maxTilt={11}>
            <div className="footer-arch-photo depth-layer-mid">
              <img
                src="/assets/footer-tiara-smile.jpg"
                alt="Sravani wearing her birthday tiara and smiling while reading her card"
              />
              <button
                type="button"
                className="photo-heart depth-layer-front"
                aria-label="Celebrate with confetti"
                onClick={(e) => emitCelebration('firework', e.clientX, e.clientY)}
              >
                ♡
              </button>
            </div>
            <div className="footer-arch-ribbon depth-layer-front">
              <span>✿ Keep this smile always, Sravani ♡</span>
            </div>
          </Tilt3DCard>

          <motion.span
            className="footer-float-balloon fb-right balloon-rose"
            animate={{ y: [0, -12, 0], rotate: [4, -4, 4] }}
            transition={{ duration: 4.6, delay: 0.4, repeat: Infinity, ease: 'easeInOut' }}
            aria-hidden="true"
          >
            <span className="balloon-shine" />
          </motion.span>
        </div>

        <p className="eyebrow">ONE LAST CHEER</p>
        <h2>
          Happy Birthday, <em>Sravani.</em>
        </h2>
        <p>Here&apos;s to turning 20 and every unforgettable memory ahead.</p>
        <div className="footer-actions">
          <button className="outline-button" onClick={launchPartyCelebration}>
            Celebrate with confetti <Sparkles size={15} />
          </button>
        </div>
        <div className="footer-line" />
        <span>Made with a whole lot of love for Sravani · 23 December 2026 ♡</span>
        <span className="footer-year">HAPPY 20TH BIRTHDAY · 2026</span>
      </footer>

      <CustomizeModal
        open={studioOpen}
        initialTab={studioTab}
        onClose={() => setStudioOpen(false)}
        songName={songName}
        musicOn={musicOn}
        onToggleMusic={() => void toggleMusic()}
        onUploadSong={handleUploadSong}
        onResetSong={handleResetSong}
        memories={memories}
        photoNames={photoNames}
        onUploadPhoto={handleUploadPhoto}
        onResetPhoto={handleResetPhoto}
        onUpdateMemoryText={handleUpdateMemoryText}
        letter={letterConfig}
        typingSpeed={typingSpeed}
        onUpdateLetter={handleUpdateLetter}
        onTestTypingLetter={handleTestTypingLetter}
        hideCustomizeUI={hideCustomizeUI}
        onToggleHideCustomizeUI={setHideCustomizeUI}
        onResetAllText={handleResetAllText}
      />
    </main>
  )
}
