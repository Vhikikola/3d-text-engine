import { useState, useEffect } from 'react'
import SplashScreen from './components/SplashScreen.jsx'
import TextEngine from './components/TextEngine.jsx'
import AIGenerator from './components/AIGenerator.jsx'

export default function App() {
  const [tab, setTab] = useState('text')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2000)
    return () => clearTimeout(timer)
  }, [])

  if (loading) return <SplashScreen />

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'transparent',
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: '10px',
          padding: '12px 20px',
          background: 'rgba(15, 15, 20, 0.95)',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          zIndex: 100,
        }}
      >
        <button
          onClick={() => setTab('text')}
          style={{
            padding: '8px 16px',
            background: tab === 'text' ? '#f39c12' : 'transparent',
            color: tab === 'text' ? '#000' : '#fff',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'all 0.2s',
          }}
        >
          3D Text Engine (React Three Fiber)
        </button>
        <button
          onClick={() => setTab('ai')}
          style={{
            padding: '8px 16px',
            background: tab === 'ai' ? '#3b82f6' : 'transparent',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'all 0.2s',
          }}
        >
          AI 3D Generator (Vanilla Three.js)
        </button>
      </div>
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {tab === 'text' ? <TextEngine /> : <AIGenerator />}
      </div>
    </div>
  )
}
