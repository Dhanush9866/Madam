import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  Copy,
  EyeOff,
  FileText,
  ImagePlus,
  Music2,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import {
  DEFAULT_LETTER,
  type LetterConfig,
  type MemoryItem,
  type TypingSpeed,
} from '../config/personalize'
import { buildPersonalizeTsSnippet } from '../utils/customStorage'

export type CustomizeTab = 'song' | 'photos' | 'letter'

interface CustomizeModalProps {
  open: boolean
  initialTab: CustomizeTab
  onClose: () => void
  songName: string | null
  musicOn: boolean
  onToggleMusic: () => void
  onUploadSong: (file: File) => Promise<void>
  onResetSong: () => Promise<void>
  memories: MemoryItem[]
  photoNames: Array<string | null>
  onUploadPhoto: (index: number, file: File) => Promise<void>
  onResetPhoto: (index: number) => Promise<void>
  onUpdateMemoryText: (index: number, label: string, note: string) => void
  letter: LetterConfig
  typingSpeed: TypingSpeed
  onUpdateLetter: (letter: LetterConfig, speed: TypingSpeed) => void
  onTestTypingLetter: () => void
  hideCustomizeUI: boolean
  onToggleHideCustomizeUI: (hide: boolean) => void
  onResetAllText: () => void
}

export default function CustomizeModal({
  open,
  initialTab,
  onClose,
  songName,
  musicOn,
  onToggleMusic,
  onUploadSong,
  onResetSong,
  memories,
  photoNames,
  onUploadPhoto,
  onResetPhoto,
  onUpdateMemoryText,
  letter,
  typingSpeed,
  onUpdateLetter,
  onTestTypingLetter,
  hideCustomizeUI,
  onToggleHideCustomizeUI,
  onResetAllText,
}: CustomizeModalProps) {
  const [tab, setTab] = useState<CustomizeTab>(initialTab)
  const [bodyDraft, setBodyDraft] = useState(() => letter.paragraphs.join('\n\n'))
  const [signatureDraft, setSignatureDraft] = useState(letter.signature)
  const [speedDraft, setSpeedDraft] = useState<TypingSpeed>(typingSpeed)
  const [copiedSnippet, setCopiedSnippet] = useState(false)

  useEffect(() => {
    if (open) {
      setTab(initialTab)
      setBodyDraft(letter.paragraphs.join('\n\n'))
      setSignatureDraft(letter.signature)
      setSpeedDraft(typingSpeed)
    }
  }, [open, initialTab, letter, typingSpeed])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const parseLetterDraft = (body: string, sig: string): LetterConfig => {
    const paragraphs = body
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
    return {
      paragraphs: paragraphs.length > 0 ? paragraphs : ['Dear Madam,'],
      signature: sig.trim() || DEFAULT_LETTER.signature,
    }
  }

  const handleLetterChange = (nextBody: string, nextSig: string, nextSpeed: TypingSpeed) => {
    setBodyDraft(nextBody)
    setSignatureDraft(nextSig)
    setSpeedDraft(nextSpeed)
    onUpdateLetter(parseLetterDraft(nextBody, nextSig), nextSpeed)
  }

  const handleCopySnippet = async () => {
    const snippet = buildPersonalizeTsSnippet(
      memories,
      parseLetterDraft(bodyDraft, signatureDraft),
    )
    try {
      await navigator.clipboard.writeText(snippet)
      setCopiedSnippet(true)
      window.setTimeout(() => setCopiedSnippet(false), 2000)
    } catch {
      // Clipboard blocked in some non-HTTPS contexts
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="customize-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="customize-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Personalize Birthday Universe"
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="customize-header">
              <div>
                <p className="eyebrow" style={{ marginBottom: 6 }}>
                  PERSONALIZE STUDIO
                </p>
                <h3>Make it uniquely yours ♡</h3>
              </div>
              <button
                type="button"
                className="icon-close-btn"
                onClick={onClose}
                aria-label="Close studio"
              >
                <X size={18} />
              </button>
            </div>

            <div className="customize-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'song'}
                className={`customize-tab ${tab === 'song' ? 'is-active' : ''}`}
                onClick={() => setTab('song')}
              >
                <Music2 size={14} /> Song
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'photos'}
                className={`customize-tab ${tab === 'photos' ? 'is-active' : ''}`}
                onClick={() => setTab('photos')}
              >
                <ImagePlus size={14} /> Photos ({memories.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'letter'}
                className={`customize-tab ${tab === 'letter' ? 'is-active' : ''}`}
                onClick={() => setTab('letter')}
              >
                <FileText size={14} /> Letter
              </button>
            </div>

            <div className="customize-body">
              {tab === 'song' && (
                <div className="customize-panel">
                  <p className="panel-desc">
                    Choose any audio file (`.mp3`, `.m4a`, `.wav`, `.ogg`) from your device. It
                    saves in this browser right away.
                  </p>

                  <div className="song-card-box">
                    <div className="song-status">
                      <span className="song-badge">
                        <Music2 size={16} />
                      </span>
                      <div>
                        <strong>
                          {songName ?? 'Vaa Senthaazhini (public/assets/vaa-senthaazhini.mp3 or instrumental)'}
                        </strong>
                        <span>
                          {songName
                            ? 'Custom audio file active — plays automatically by default'
                            : 'Drop vaa-senthaazhini.mp3 in public/assets/ or choose your MP3 below'}
                        </span>
                      </div>
                    </div>

                    <div className="song-btn-row">
                      <label className="primary-button upload-label">
                        <Upload size={15} /> Choose song file
                        <input
                          type="file"
                          accept="audio/*"
                          hidden
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) void onUploadSong(file)
                            e.currentTarget.value = ''
                          }}
                        />
                      </label>

                      <button type="button" className="outline-button" onClick={onToggleMusic}>
                        {musicOn ? 'Mute / Pause preview' : 'Play preview'}
                      </button>

                      {songName && (
                        <button
                          type="button"
                          className="ghost-button"
                          onClick={() => void onResetSong()}
                        >
                          <Trash2 size={14} /> Reset song
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {tab === 'photos' && (
                <div className="customize-panel">
                  <p className="panel-desc">
                    Upload your {memories.length} hanging portrait photos whenever you&apos;re ready
                    (and optionally add titles or captions).
                  </p>

                  <div className="photo-editor-list">
                    {memories.map((mem, idx) => (
                      <div className="photo-editor-item" key={idx}>
                        <div className="photo-thumb-wrap">
                          <img
                            key={mem.image}
                            src={mem.image}
                            alt={mem.label}
                            onError={(e) => {
                              e.currentTarget.style.opacity = '0'
                            }}
                          />
                          <span>0{idx + 1}</span>
                        </div>

                        <div className="photo-editor-fields">
                          <input
                            type="text"
                            value={mem.label}
                            placeholder="Memory title"
                            onChange={(e) =>
                              onUpdateMemoryText(idx, e.target.value, mem.note)
                            }
                          />
                          <input
                            type="text"
                            value={mem.note}
                            placeholder="Short sweet caption"
                            onChange={(e) =>
                              onUpdateMemoryText(idx, mem.label, e.target.value)
                            }
                          />
                          <div className="photo-editor-actions">
                            <label className="outline-button upload-label-sm">
                              <Upload size={13} /> {photoNames[idx] ? 'Change photo' : 'Upload photo'}
                              <input
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={(e) => {
                                  const file = e.target.files?.[0]
                                  if (file) void onUploadPhoto(idx, file)
                                  e.currentTarget.value = ''
                                }}
                              />
                            </label>
                            {photoNames[idx] && (
                              <button
                                type="button"
                                className="ghost-button"
                                onClick={() => void onResetPhoto(idx)}
                              >
                                <RotateCcw size={13} /> Reset
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'letter' && (
                <div className="customize-panel">
                  <p className="panel-desc">
                    Write your heartfelt letter below (leave a blank line between paragraphs). When
                    opened, the 3D envelope will type it out live!
                  </p>

                  <label className="field-label">
                    Letter body
                    <textarea
                      rows={8}
                      value={bodyDraft}
                      onChange={(e) =>
                        handleLetterChange(e.target.value, signatureDraft, speedDraft)
                      }
                      placeholder="Dear Madam,&#10;&#10;Write your birthday message here..."
                    />
                  </label>

                  <label className="field-label">
                    Signature
                    <textarea
                      rows={2}
                      value={signatureDraft}
                      onChange={(e) =>
                        handleLetterChange(bodyDraft, e.target.value, speedDraft)
                      }
                      placeholder="Always cheering for you,&#10;Your best friend ♡"
                    />
                  </label>

                  <div className="speed-row">
                    <span>Typing speed:</span>
                    <div className="speed-pills">
                      {(['gentle', 'natural', 'brisk'] as const).map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          className={`speed-pill ${speedDraft === sp ? 'is-active' : ''}`}
                          onClick={() => handleLetterChange(bodyDraft, signatureDraft, sp)}
                        >
                          {sp}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="letter-editor-footer">
                    <button
                      type="button"
                      className="primary-button"
                      onClick={onTestTypingLetter}
                    >
                      <Sparkles size={15} /> Open &amp; watch typing
                    </button>
                    <button
                      type="button"
                      className="ghost-button"
                      onClick={() => {
                        onResetAllText()
                        setBodyDraft(DEFAULT_LETTER.paragraphs.join('\n\n'))
                        setSignatureDraft(DEFAULT_LETTER.signature)
                      }}
                    >
                      <RotateCcw size={13} /> Reset default text
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="customize-footer">
              <div className="deploy-tip">
                <strong>Sharing online?</strong> Drop files into <code>public/assets/</code> (
                <code>vaa-senthaazhini.mp3</code>, <code>memory-1.jpg</code>..<code>4.jpg</code>)
                and paste the snippet into <code>src/config/personalize.ts</code>.
              </div>
              <div className="customize-footer-actions">
                <button type="button" className="ghost-button" onClick={handleCopySnippet}>
                  {copiedSnippet ? <Check size={13} /> : <Copy size={13} />}
                  {copiedSnippet ? 'Copied config!' : 'Copy personalize.ts'}
                </button>
                <button
                  type="button"
                  className="ghost-button"
                  onClick={() => onToggleHideCustomizeUI(!hideCustomizeUI)}
                  title="Hide edit buttons when presenting to Madam (add ?edit=1 to URL or press Shift+E anytime to reopen)"
                >
                  <EyeOff size={13} /> {hideCustomizeUI ? 'Show edit buttons' : 'Gift view mode'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
