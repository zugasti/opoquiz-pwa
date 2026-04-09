import { useState } from 'react'
import HomeScreen from './screens/HomeScreen'
import QuizScreen from './screens/QuizScreen'
import AboutScreen from './screens/AboutScreen'

export default function App() {
  const [screen, setScreen] = useState('home')
  const [quizTemario, setQuizTemario] = useState(null)

  function startQuiz(temario) {
    setQuizTemario(temario)
    setScreen('quiz')
  }

  function goHome() {
    setQuizTemario(null)
    setScreen('home')
  }

  if (screen === 'quiz' && quizTemario) {
    return <QuizScreen temario={quizTemario} onExit={goHome} />
  }
  if (screen === 'about') {
    return <AboutScreen onBack={() => setScreen('home')} />
  }
  return (
    <HomeScreen
      onStartQuiz={startQuiz}
      onAbout={() => setScreen('about')}
    />
  )
}
