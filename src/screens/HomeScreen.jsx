import { useState, useEffect, useRef } from 'react'
import {
  getTemarios, saveTemario, deleteTemario,
  getAllStats, getStreak, answeredCount, accuracy
} from '../services/storage'
import styles from './HomeScreen.module.css'

export default function HomeScreen({ onStartQuiz, onAbout }) {
  const [temarios, setTemarios] = useState([])
  const [stats, setStats] = useState({})
  const [streak, setStreak] = useState(0)
  const [toast, setToast] = useState(null)
  const fileRef = useRef()

  function reload() {
    setTemarios(getTemarios())
    setStats(getAllStats())
    setStreak(getStreak())
  }

  useEffect(() => { reload() }, [])

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    try {
      const text = await file.text()
      const decoded = JSON.parse(text)
      let preguntas = []
      let nombre = file.name.replace(/\.json$/i, '').replace(/_/g, ' ')
      if (Array.isArray(decoded)) {
        preguntas = decoded
      } else if (decoded.preguntas) {
        preguntas = decoded.preguntas
        if (decoded.fuentes?.[0]) nombre = decoded.fuentes[0]
      }
      if (!preguntas.length) throw new Error('Sin preguntas')
      const id = Date.now().toString()
      const customNombre = prompt(`Nombre del temario (${preguntas.length} preguntas):`, nombre)
      if (!customNombre) return
      saveTemario(id, customNombre.trim(), preguntas)
      reload()
      showToast(`"${customNombre.trim()}" añadido · ${preguntas.length} preguntas`)
    } catch (err) {
      showToast('Error al leer el archivo JSON', 'error')
    }
  }

  function confirmDelete(t) {
    if (confirm(`¿Eliminar "${t.nombre}"?\nSe borrará todo el progreso.`)) {
      deleteTemario(t.id)
      reload()
      showToast(`"${t.nombre}" eliminado`, 'error')
    }
  }

  const totalQ = temarios.reduce((s, t) => s + (t.preguntas?.length || 0), 0)

  return (
    <div className={styles.screen}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.headerTop}>
            <div className={styles.logo}>
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <rect width="32" height="32" rx="8" fill="white" fillOpacity=".2"/>
                <path d="M9 10h10l-8 12h10" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className={styles.logoText}>Opoquiz</span>
            </div>
            <div className={styles.headerActions}>
              {streak > 0 && (
                <div className={styles.streak}>
                  <span>🔥</span>
                  <span>{streak} {streak === 1 ? 'día' : 'días'}</span>
                </div>
              )}
              <button className={styles.infoBtn} onClick={onAbout} aria-label="Acerca de">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
                </svg>
              </button>
            </div>
          </div>
          <div className={styles.headerStats}>
            <span>{temarios.length} {temarios.length === 1 ? 'temario' : 'temarios'}</span>
            {totalQ > 0 && <span>·</span>}
            {totalQ > 0 && <span>{totalQ.toLocaleString()} preguntas</span>}
          </div>
        </div>
      </header>

      {/* Content */}
      <div className={styles.content}>
        {temarios.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
                <rect x="9" y="3" width="6" height="4" rx="2"/>
                <line x1="9" y1="12" x2="15" y2="12"/>
                <line x1="9" y1="16" x2="13" y2="16"/>
              </svg>
            </div>
            <h2 className={styles.emptyTitle}>Sin temarios</h2>
            <p className={styles.emptyText}>Añade un archivo JSON de preguntas para empezar</p>
          </div>
        ) : (
          <div className={styles.list}>
            {temarios.map((t, i) => {
              const ans = answeredCount(t.preguntas || [], stats, t.id)
              const acc = accuracy(t.preguntas || [], stats, t.id)
              const total = t.preguntas?.length || 0
              const progress = total > 0 ? ans / total : 0
              const hasProgress = ans > 0
              return (
                <div
                  key={t.id}
                  className={styles.card}
                  style={{ animationDelay: `${i * 0.06}s` }}
                >
                  <button className={styles.cardMain} onClick={() => onStartQuiz(t)}>
                    <div className={styles.cardIcon}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
                        <rect x="9" y="3" width="6" height="4" rx="2"/>
                        <line x1="9" y1="12" x2="15" y2="12"/>
                        <line x1="9" y1="16" x2="13" y2="16"/>
                      </svg>
                    </div>
                    <div className={styles.cardBody}>
                      <div className={styles.cardName}>{t.nombre}</div>
                      <div className={styles.cardSub}>{total} preguntas</div>
                      {hasProgress && (
                        <div className={styles.cardProgress}>
                          <div className={styles.progressBar}>
                            <div className={styles.progressFill} style={{ width: `${progress * 100}%` }} />
                          </div>
                          <div className={styles.cardMeta}>
                            <span>{ans}/{total} respondidas</span>
                            <span className={styles.accuracy} style={{
                              color: acc >= 0.75 ? 'var(--green)' : acc >= 0.5 ? 'var(--amber)' : 'var(--red)'
                            }}>
                              {Math.round(acc * 100)}% acierto
                            </span>
                          </div>
                        </div>
                      )}
                      {!hasProgress && (
                        <div className={styles.cardHint}>Toca para empezar</div>
                      )}
                    </div>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={styles.cardArrow}>
                      <polyline points="9 18 15 12 9 6"/>
                    </svg>
                  </button>
                  <button className={styles.deleteBtn} onClick={() => confirmDelete(t)} aria-label="Eliminar">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                      <path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
                    </svg>
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* FAB */}
      <button className={styles.fab} onClick={() => fileRef.current?.click()}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Añadir temario
      </button>
      <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleFileChange} />

      {/* Toast */}
      {toast && (
        <div className={`${styles.toast} ${toast.type === 'error' ? styles.toastError : ''} animate-up`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}
