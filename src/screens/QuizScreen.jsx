import { useState, useEffect, useRef } from 'react'
import { buildWeightedQueue, getStatsForTemario, recordAnswer, saveSession } from '../services/storage'
import styles from './QuizScreen.module.css'

const OPTION_KEYS = ['a', 'b', 'c', 'd']

export default function QuizScreen({ temario, onExit }) {
  const [queue, setQueue] = useState([])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answered, setAnswered] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const scrollRef = useRef()

  useEffect(() => {
    const stats = getStatsForTemario(temario.id)
    const q = buildWeightedQueue(temario.preguntas || [], stats, temario.id)
    setQueue(q)
  }, [temario])

  const current = queue[index]
  const isAnswered = selected !== null
  const progress = queue.length > 0 ? (index) / queue.length : 0

  function handleSelect(key) {
    if (isAnswered) return
    const isCorrect = key === current.respuesta_correcta
    setSelected(key)
    setAnswered(a => a + 1)
    if (isCorrect) setCorrect(c => c + 1)
    recordAnswer(temario.id, current.id, isCorrect)
    // Scroll down to see feedback
    setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
    }, 100)
  }

  function handleNext() {
    if (index + 1 >= queue.length) {
      saveSession(temario.id, temario.nombre, answered + 1, correct + (selected === current?.respuesta_correcta ? 1 : 0))
      setShowResult(true)
      return
    }
    setIndex(i => i + 1)
    setSelected(null)
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleExit() {
    if (answered > 0) {
      saveSession(temario.id, temario.nombre, answered, correct)
    }
    onExit()
  }

  if (!queue.length) {
    return (
      <div className={styles.screen}>
        <header className={styles.header}>
          <button className={styles.closeBtn} onClick={onExit}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
          <span className={styles.headerTitle}>Sin preguntas</span>
        </header>
        <div className={styles.emptyState}>
          <p>Este temario no tiene respuestas correctas definidas.</p>
          <button className={styles.btnPrimary} onClick={onExit}>Volver</button>
        </div>
      </div>
    )
  }

  if (showResult) {
    const pct = answered > 0 ? Math.round((correct / answered) * 100) : 0
    return (
      <div className={styles.screen}>
        <div className={styles.resultScreen}>
          <div className={styles.resultEmoji}>{pct >= 75 ? '🎉' : pct >= 50 ? '👍' : '💪'}</div>
          <h2 className={styles.resultTitle}>Sesión completada</h2>
          <div className={styles.resultStats}>
            <div className={styles.resultStat}>
              <span className={styles.resultStatVal}>{answered}</span>
              <span className={styles.resultStatLabel}>respondidas</span>
            </div>
            <div className={styles.resultDivider}/>
            <div className={styles.resultStat}>
              <span className={styles.resultStatVal} style={{ color: pct >= 75 ? 'var(--green)' : pct >= 50 ? 'var(--amber)' : 'var(--red)' }}>
                {pct}%
              </span>
              <span className={styles.resultStatLabel}>acierto</span>
            </div>
            <div className={styles.resultDivider}/>
            <div className={styles.resultStat}>
              <span className={styles.resultStatVal}>{correct}</span>
              <span className={styles.resultStatLabel}>correctas</span>
            </div>
          </div>
          <button className={styles.btnPrimary} onClick={onExit}>Volver al inicio</button>
        </div>
      </div>
    )
  }

  if (!current) return null

  const isCorrect = selected === current.respuesta_correcta

  return (
    <div className={styles.screen}>
      {/* Header */}
      <header className={styles.header}>
        <button className={styles.closeBtn} onClick={handleExit} aria-label="Salir">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
        <div className={styles.headerCenter}>
          <span className={styles.headerSub}>{temario.nombre}</span>
          <span className={styles.headerTitle}>{index + 1} / {queue.length}</span>
        </div>
        <div style={{ width: 36 }} />
      </header>

      {/* Progress bar */}
      <div className={styles.progressTrack}>
        <div className={styles.progressFill} style={{ width: `${progress * 100}%` }} />
      </div>

      {/* Content */}
      <div className={styles.content} ref={scrollRef}>
        {/* Question */}
        <div className={styles.questionCard} key={index}>
          <p className={styles.questionText}>{current.pregunta}</p>
        </div>

        {/* Options */}
        <div className={styles.options}>
          {OPTION_KEYS.filter(k => current.opciones?.[k]).map(key => {
            let state = 'idle'
            if (isAnswered) {
              if (key === current.respuesta_correcta) state = 'correct'
              else if (key === selected) state = 'wrong'
              else state = 'dimmed'
            }
            return (
              <button
                key={key}
                className={`${styles.option} ${styles[`option_${state}`]}`}
                onClick={() => handleSelect(key)}
                disabled={isAnswered}
              >
                <span className={styles.optionBadge}>{key.toUpperCase()}</span>
                <span className={styles.optionText}>{current.opciones[key]}</span>
                {state === 'correct' && (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className={styles.optionIcon}>
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
                {state === 'wrong' && (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className={styles.optionIcon}>
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                )}
              </button>
            )
          })}
        </div>

        {/* Feedback */}
        {isAnswered && (
          <div className={`${styles.feedback} ${isCorrect ? styles.feedbackCorrect : styles.feedbackWrong} animate-pop`}>
            <div className={styles.feedbackIcon}>
              {isCorrect ? '✓' : '✗'}
            </div>
            <div className={styles.feedbackBody}>
              {isCorrect ? (
                <strong>¡Correcto!</strong>
              ) : (
                <>
                  <strong>Incorrecto</strong>
                  <p>La respuesta correcta es <b>{current.respuesta_correcta?.toUpperCase()}</b>: {current.opciones?.[current.respuesta_correcta]}</p>
                </>
              )}
            </div>
          </div>
        )}

        {/* Next button */}
        {isAnswered && (
          <button className={`${styles.nextBtn} animate-up`} onClick={handleNext}>
            {index + 1 >= queue.length ? 'Ver resultado' : 'Siguiente'}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        )}

        <div style={{ height: 32 }} />
      </div>
    </div>
  )
}
