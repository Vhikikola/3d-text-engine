import { Component } from 'react'
import { Html } from '@react-three/drei'

export default class FontErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('Font Loading Error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <Html center>
          <div
            style={{
              background: 'rgba(220, 38, 38, 0.9)',
              color: 'white',
              padding: '15px 20px',
              borderRadius: '8px',
              textAlign: 'center',
              border: '1px solid #fca5a5',
            }}
          >
            <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>⚠️ Failed to load 3D Font</div>
            <div
              style={{
                fontSize: '12px',
                opacity: 0.9,
                maxWidth: '300px',
                whiteSpace: 'normal',
              }}
            >
              {this.state.error?.message || 'Invalid JSON format or File Not Found.'}
            </div>
          </div>
        </Html>
      )
    }
    return this.props.children
  }
}
