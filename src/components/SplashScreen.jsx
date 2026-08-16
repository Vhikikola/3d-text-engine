export default function SplashScreen() {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100vw',
        height: '100vh',
        background: '#0a0a0a',
        color: '#f39c12',
        fontFamily: "'Inter', sans-serif",
        flexDirection: 'column',
        gap: '20px',
      }}
    >
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@700&display=swap');
      `}</style>
      <div
        style={{
          width: '60px',
          height: '60px',
          border: '5px solid rgba(243, 156, 18, 0.3)',
          borderTopColor: '#f39c12',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }}
      />
      <div style={{ fontSize: '24px', fontWeight: 'bold' }}>Loading 3D Engine...</div>
    </div>
  )
}
