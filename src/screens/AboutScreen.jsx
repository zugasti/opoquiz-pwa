import styles from './AboutScreen.module.css'

export default function AboutScreen({ onBack }) {
  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <button className={styles.backBtn} onClick={onBack}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <span className={styles.headerTitle}>Acerca de</span>
        <div style={{ width: 36 }} />
      </header>

      <div className={styles.content}>
        {/* Logo */}
        <div className={styles.logoWrap}>
          <div className={styles.logoBox}>
            <svg viewBox="0 0 100 100" width="80" height="80" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Orejas */}
              <ellipse cx="29" cy="32" rx="13" ry="13" fill="#374151"/>
              <ellipse cx="29" cy="32" rx="8" ry="8" fill="#6B7280"/>
              {/* Pendiente */}
              <circle cx="19" cy="42" r="3.5" fill="none" stroke="#FCD34D" strokeWidth="1.8"/>
              <ellipse cx="19" cy="46.5" rx="2" ry="2.5" fill="#FCD34D"/>
              <ellipse cx="71" cy="32" rx="13" ry="13" fill="#374151"/>
              <ellipse cx="71" cy="32" rx="8" ry="8" fill="#6B7280"/>
              {/* Cabeza */}
              <ellipse cx="50" cy="58" rx="26" ry="24" fill="#4B5563"/>
              {/* Gafas */}
              <circle cx="41" cy="54" r="7" fill="none" stroke="#1F2937" strokeWidth="2"/>
              <circle cx="59" cy="54" r="7" fill="none" stroke="#1F2937" strokeWidth="2"/>
              <line x1="48" y1="54" x2="52" y2="54" stroke="#1F2937" strokeWidth="2"/>
              <line x1="34" y1="52" x2="30" y2="50" stroke="#1F2937" strokeWidth="2"/>
              <line x1="66" y1="52" x2="70" y2="50" stroke="#1F2937" strokeWidth="2"/>
              {/* Ojos dentro de gafas */}
              <circle cx="41" cy="54" r="3.5" fill="#1F2937"/>
              <circle cx="59" cy="54" r="3.5" fill="#1F2937"/>
              <circle cx="42.5" cy="52.5" r="1.2" fill="white"/>
              <circle cx="60.5" cy="52.5" r="1.2" fill="white"/>
              {/* Nariz */}
              <ellipse cx="50" cy="64" rx="3.5" ry="2.2" fill="#F9A8D4"/>
              {/* Bigotes */}
              <line x1="24" y1="63" x2="44" y2="65" stroke="#9CA3AF" strokeWidth="1" strokeLinecap="round"/>
              <line x1="24" y1="67" x2="44" y2="66" stroke="#9CA3AF" strokeWidth="1" strokeLinecap="round"/>
              <line x1="56" y1="65" x2="76" y2="63" stroke="#9CA3AF" strokeWidth="1" strokeLinecap="round"/>
              <line x1="56" y1="66" x2="76" y2="67" stroke="#9CA3AF" strokeWidth="1" strokeLinecap="round"/>
              {/* Boca */}
              <path d="M44 71 Q50 77 56 71" fill="none" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
        </div>

        <h1 className={styles.name}>Saguz</h1>
        <p className={styles.sub}>by Ander Zugasti</p>

        {/* Info */}
        <div className={styles.card}>
          <div className={styles.row}>
            <span className={styles.rowLabel}>App</span>
            <span className={styles.rowVal}>Opoquiz</span>
          </div>
          <div className={styles.divider}/>
          <div className={styles.row}>
            <span className={styles.rowLabel}>Versión</span>
            <span className={styles.rowVal}>1.0.0</span>
          </div>
          <div className={styles.divider}/>
          <div className={styles.row}>
            <span className={styles.rowLabel}>Año</span>
            <span className={styles.rowVal}>2025</span>
          </div>
          <div className={styles.divider}/>
          <div className={styles.row}>
            <span className={styles.rowLabel}>Tecnología</span>
            <span className={styles.rowVal}>React PWA</span>
          </div>
        </div>

        {/* Description */}
        <div className={styles.desc}>
          App de estudio para oposiciones con repetición espaciada. Las preguntas falladas se repiten con más frecuencia para reforzar el aprendizaje.
        </div>

        <p className={styles.copy}>© 2025 Ander Zugasti · Todos los derechos reservados</p>
      </div>
    </div>
  )
}
