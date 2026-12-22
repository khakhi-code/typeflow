import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Award, CheckCircle2, Lock, RefreshCw, Star, Target } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'
import { useStore } from '../store/useStore'
import { useToast } from '../store/useToast'
import { useAuth } from '../context/AuthContext'
import { useSessionSaver } from '../hooks/useSessionSaver'
import { getLesson, isLessonUnlocked, LESSONS } from '../data/lessons'
import { bestWpm } from '../utils/stats'
import TypingSession from '../components/TypingSession'
import LessonCertificate from '../components/LessonCertificate'
import YouTubeEmbed from '../components/YouTubeEmbed'
import { LESSON_VIDEO_MAP, TUTORIAL_VIDEOS } from '../data/videos'

const FINGERS = [
  { key: 'Left pinkie', color: '#F07878' }, { key: 'Left ring', color: '#E5B567' },
  { key: 'Left middle', color: '#8B9CF6' }, { key: 'Left index', color: '#7AC99A' },
  { key: 'Right index', color: '#7AC99A' }, { key: 'Right middle', color: '#8B9CF6' },
  { key: 'Right ring', color: '#E5B567' }, { key: 'Right pinkie', color: '#F07878' },
]

function starsFor(result, lesson) {
  const { wpm, accuracy } = result
  if (wpm >= lesson.wpmReq * 1.5 && accuracy >= 98) return 5
  if (wpm >= lesson.wpmReq * 1.25 && accuracy >= lesson.accuracyReq) return 4
  if (wpm >= lesson.wpmReq && accuracy >= lesson.accuracyReq) return 3
  if (wpm >= lesson.wpmReq * 0.75 && accuracy >= lesson.accuracyReq - 5) return 2
  if (accuracy >= lesson.accuracyReq - 10) return 1
  return 0
}

export default function LessonDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const lessonId = Number(id)
  const [resetKey, setResetKey] = useState(0)
  const [textIndex, setTextIndex] = useState(0)
  const [lastResult, setLastResult] = useState(null)
  const [lastStars, setLastStars] = useState(0)
  const [certOpen, setCertOpen] = useState(false)
  const lesson = getLesson(lessonId)
  const completed = useStore((s) => s.lessonProgress)
  const sessions = useStore((s) => s.sessions)
  const completeLesson = useStore((s) => s.completeLesson)
  const push = useToast((s) => s.push)
  const { profile, user } = useAuth()
  const saveSession = useSessionSaver()

  useEffect(() => {
    setTextIndex(0)
    setLastResult(null)
    setLastStars(0)
    setCertOpen(false)
    setResetKey((k) => k + 1)
  }, [lessonId])

  useSEO({
    title: lesson ? `Lesson ${lesson.id}: ${lesson.title} | TYPEFLOW` : 'Lesson | TYPEFLOW',
    description: lesson?.description || 'Learn to type with TYPEFLOW structured lessons.',
  })

  const handleFinish = useCallback((result) => {
    saveSession(result, { mode: 'words', source: 'lesson', label: `Lesson ${lesson.id}: ${lesson.title}` })
    // Ending a lesson early still shows the result, but stars require typing
    // the whole passage so a few fast characters cannot unlock the next lesson.
    const typedAll = result.totalChars >= (result.text?.length || 0)
    const stars = typedAll ? starsFor(result, lesson) : 0
    setLastResult(result)
    setLastStars(stars)
    if (stars > 0) {
      completeLesson(lesson.id, { stars, wpm: result.wpm, accuracy: result.accuracy })
      setCertOpen(true)
      push({
        title: `Congratulations! Lesson ${lesson.id} complete — ${stars} star${stars > 1 ? 's' : ''}!`,
        description: stars === 5 ? 'Outstanding! You are ready for the next lesson.' : 'Keep practising or move on to the next lesson.',
      })
    } else if (!typedAll) {
      push({
        title: 'Lesson ended early',
        description: 'Finish the whole passage to earn stars and complete the lesson.',
      })
    }
  }, [saveSession, lesson, completeLesson, push])

  if (!lesson) return <div className="card p-10 text-center text-muted">Lesson not found. <Link to="/lessons" className="text-gold">Back to lessons</Link></div>

  if (!isLessonUnlocked(lesson.id, completed)) {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center">
        <Lock size={28} className="mx-auto text-muted" />
        <h2 className="mt-4 text-lg font-semibold text-ink">This lesson is locked</h2>
        <p className="mt-2 text-sm text-muted">Finish lesson {lesson.id - 1} first to keep your learning on track.</p>
        <Link to={`/lessons/${lesson.id - 1}`} className="btn btn-primary mt-6">Go to lesson {lesson.id - 1}</Link>
      </div>
    )
  }

  const progress = completed[lesson.id]
  const texts = lesson.texts?.length ? lesson.texts : [lesson.text]
  const activeText = texts[textIndex % texts.length]
  const tierLessons = LESSONS.filter((l) => l.tier === lesson.tier)
  const hasPrev = lesson.id > 1
  const hasNext = lesson.id < LESSONS.length && isLessonUnlocked(lesson.id + 1, { ...completed, ...(lastStars > 0 ? { [lesson.id]: true } : {}) })
  const recipientName = profile?.full_name || user?.email?.split('@')[0] || 'TYPEFLOW Learner'

  const cycleText = () => {
    setTextIndex((i) => (i + 1) % texts.length)
    setResetKey((k) => k + 1)
  }

  const selectText = (idx) => {
    setTextIndex(idx)
    setResetKey((k) => k + 1)
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <div className="flex items-center gap-2">
        <Link to="/lessons" className="icon-btn"><ArrowLeft size={18} /></Link>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo">{lesson.tier} · Lesson {String(lesson.id).padStart(2, '0')}</div>
          <h2 className="truncate text-lg font-bold text-ink">{lesson.title}</h2>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <select
            aria-label={`Switch lesson in ${lesson.tier}`}
            value={lesson.id}
            onChange={(e) => navigate(`/lessons/${e.target.value}`)}
            className="input h-8 py-1 text-xs"
          >
            {tierLessons.map((l) => {
              const unlocked = isLessonUnlocked(l.id, completed)
              return (
                <option key={l.id} value={l.id} disabled={!unlocked}>
                  Lesson {l.id}: {l.title}{unlocked ? '' : ' (Locked)'}
                </option>
              )
            })}
          </select>
          {texts.length > 1 && (
            <button type="button" onClick={cycleText} className="btn btn-ghost btn-sm" title="Switch practice passage">
              <RefreshCw size={14} /> Passage {(textIndex % texts.length) + 1}/{texts.length}
            </button>
          )}
          {progress && (
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={16} className={i <= progress.stars ? 'fill-gold text-gold' : 'text-muted/40'} />)}
            </div>
          )}
        </div>
      </div>

      <section className="card grid gap-5 p-5 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <p className="text-sm leading-relaxed text-muted">{lesson.description}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            <span className="flex items-center gap-1.5 text-ink"><Target size={14} className="text-gold" /> Target: <strong>{lesson.wpmReq} WPM</strong></span>
            <span className="flex items-center gap-1.5 text-ink"><CheckCircle2 size={14} className="text-success" /> Accuracy: <strong>{lesson.accuracyReq}%</strong></span>
          </div>
          <div className="mt-4 text-xs text-muted"><span className="font-semibold text-ink">Focus:</span> {lesson.focus}</div>
        </div>
        <div>
          <div className="config-label">Target keys</div>
          <div className="flex flex-wrap gap-1.5">
            {lesson.targetKeys.length ? lesson.targetKeys.map((k) => (
              <kbd key={k} className="key-chip">{k === ' ' ? 'Space' : k}</kbd>
            )) : <span className="text-xs text-muted">Mixed keys</span>}
          </div>
          <div className="config-label mt-4">Finger guide</div>
          <div className="grid grid-cols-2 gap-1.5">
            {FINGERS.map((f) => (
              <div key={f.key} className="flex items-center gap-1.5 text-[10px] text-muted">
                <span className="h-2 w-2 rounded-full" style={{ background: f.color }} /> {f.key}
              </div>
            ))}
          </div>
        </div>
      </section>

      {texts.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2.5">
          <span className="mr-2 text-xs font-semibold text-muted">Practice passages:</span>
          {texts.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => selectText(i)}
              className={`chip h-7 px-2.5 text-xs ${textIndex % texts.length === i ? 'is-active' : ''}`}
            >
              #{i + 1}
            </button>
          ))}
        </div>
      )}

      <TypingSession
        text={activeText}
        label={`Lesson ${lesson.id} · Passage ${(textIndex % texts.length) + 1}/${texts.length}`}
        mode="words"
        onFinish={handleFinish}
        onNewTest={cycleText}
        resetKey={resetKey}
        previousBest={bestWpm(sessions)}
        showKeyboard
        extraActions={
          <>
            {texts.length > 1 && (
              <button type="button" className="btn btn-secondary" onClick={cycleText}>
                <RefreshCw size={15} /> Change Passage ({((textIndex + 1) % texts.length) + 1}/{texts.length})
              </button>
            )}
            {hasPrev && (
              <button type="button" className="btn btn-ghost" onClick={() => navigate(`/lessons/${lesson.id - 1}`)}>
                <ArrowLeft size={15} /> Previous Lesson
              </button>
            )}
            {hasNext && (
              <button type="button" className="btn btn-primary" onClick={() => navigate(`/lessons/${lesson.id + 1}`)}>
                Next Lesson <ArrowRight size={15} />
              </button>
            )}
            {lastResult && lastStars > 0 && (
              <button type="button" className="btn btn-secondary" onClick={() => setCertOpen(true)}>
                <Award size={15} /> Certificate
              </button>
            )}
          </>
        }
      />

      <LessonCertificate
        open={certOpen}
        onClose={() => setCertOpen(false)}
        recipientName={recipientName}
        lesson={lesson}
        result={lastResult}
        stars={lastStars}
      />

      {LESSON_VIDEO_MAP[lesson.id] && TUTORIAL_VIDEOS[LESSON_VIDEO_MAP[lesson.id]] && (
        <YouTubeEmbed {...TUTORIAL_VIDEOS[LESSON_VIDEO_MAP[lesson.id]]} />
      )}
    </div>
  )
}
