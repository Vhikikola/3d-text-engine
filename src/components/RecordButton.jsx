import { useState, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'

export default function RecordButton() {
  const { gl } = useThree()
  const [recording, setRecording] = useState(false)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])

  const startRecording = () => {
    const stream = gl.domElement.captureStream(60)
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data)
    }
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' })
      chunksRef.current = []
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = '3d-text-rotation.webm'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
    recorder.start()
    recorderRef.current = recorder
    setRecording(true)
  }

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop()
      setRecording(false)
    }
  }

  return (
    <Html center style={{ position: 'absolute', bottom: '-150px', whiteSpace: 'nowrap' }}>
      <button
        onClick={recording ? stopRecording : startRecording}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          cursor: 'pointer',
          backgroundColor: recording ? '#ff4757' : '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          fontWeight: 'bold',
        }}
      >
        {recording ? '⏹ Stop & Download Video' : '⏺ Record Auto-Rotate'}
      </button>
    </Html>
  )
}
