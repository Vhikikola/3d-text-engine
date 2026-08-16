import { Html, useProgress } from '@react-three/drei'

export default function LoadingIndicator() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div style={{ color: '#f39c12', fontSize: '20px', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
        Loading Engine... {progress.toFixed(0)}%
      </div>
    </Html>
  )
}
