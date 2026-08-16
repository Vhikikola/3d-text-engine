import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, ContactShadows } from '@react-three/drei'

function AnimatedTorus() {
  const ref = useRef(null)
  useFrame((state, delta) => {
    if (!ref.current) return
    ref.current.rotation.x += delta * 0.2
    ref.current.rotation.y += delta * 0.3
  })
  return (
    <mesh ref={ref}>
      <torusKnotGeometry args={[1.4, 0.45, 180, 32]} />
      <meshPhysicalMaterial
        color="#a855f7"
        metalness={0.3}
        roughness={0.15}
        clearcoat={1}
        clearcoatRoughness={0.1}
        transmission={0.6}
        ior={1.4}
      />
    </mesh>
  )
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[6, 8, 5]} intensity={1.2} />
      <pointLight position={[-6, -4, -6]} intensity={1.5} color="#22d3ee" />
      <pointLight position={[6, -4, -4]} intensity={1.2} color="#f0abfc" />
      <Float speed={1.5} rotationIntensity={0.4} floatIntensity={1.2}>
        <AnimatedTorus />
      </Float>
      <ContactShadows position={[0, -2.4, 0]} opacity={0.5} scale={12} blur={2.5} far={5} color="#000000" />
    </>
  )
}

export default function ComingSoon() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = `
      .cs-container {
        position: relative;
        height: 100%;
        min-height: 100%;
        overflow: hidden;
        background: radial-gradient(1200px 600px at 20% 10%, rgba(168, 85, 247, 0.18), transparent 60%),
                    radial-gradient(900px 500px at 80% 90%, rgba(34, 211, 238, 0.14), transparent 55%),
                    #0a0a0f;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        font-family: 'Inter', system-ui, sans-serif;
      }
      .cs-canvas-wrap {
        position: absolute;
        inset: 0;
      }
      .cs-card {
        position: relative;
        z-index: 2;
        max-width: 560px;
        margin: 0 24px;
        padding: 48px 48px 40px;
        text-align: center;
        border-radius: 24px;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.04));
        border: 1px solid rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2);
      }
      .cs-badge {
        display: inline-block;
        padding: 6px 14px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 2px;
        text-transform: uppercase;
        color: #e9d5ff;
        background: rgba(168, 85, 247, 0.25);
        border: 1px solid rgba(168, 85, 247, 0.4);
        margin-bottom: 18px;
      }
      .cs-title {
        font-size: 42px;
        font-weight: 800;
        letter-spacing: -1px;
        margin: 0 0 12px;
        background: linear-gradient(135deg, #f0abfc 0%, #a855f7 40%, #22d3ee 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
      .cs-subtitle {
        font-size: 15px;
        line-height: 1.6;
        color: rgba(255, 255, 255, 0.72);
        margin: 0 auto 28px;
        max-width: 440px;
      }
      .cs-features {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        justify-content: center;
        margin-bottom: 32px;
      }
      .cs-chip {
        padding: 8px 14px;
        border-radius: 10px;
        font-size: 13px;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.85);
        background: rgba(255, 255, 255, 0.07);
        border: 1px solid rgba(255, 255, 255, 0.12);
      }
      .cs-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 13px 28px;
        border-radius: 12px;
        font-size: 14px;
        font-weight: 700;
        color: #fff;
        cursor: pointer;
        border: none;
        background: linear-gradient(135deg, #a855f7, #7c3aed);
        box-shadow: 0 10px 30px rgba(168, 85, 247, 0.4);
        transition: transform 0.2s, box-shadow 0.2s;
        text-decoration: none;
      }
      .cs-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 14px 40px rgba(168, 85, 247, 0.55);
      }
      .cs-foot {
        margin-top: 22px;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.4);
      }
      @media (max-width: 640px) {
        .cs-card { padding: 36px 24px 32px; }
        .cs-title { font-size: 32px; }
      }
    `
    document.head.appendChild(style)
    return () => style.remove()
  }, [])

  return (
    <div className="cs-container" ref={canvasRef}>
      <div className="cs-canvas-wrap">
        <Canvas
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
          camera={{ position: [0, 0, 5.5], fov: 45 }}
        >
          <Scene />
        </Canvas>
      </div>
      <div className="cs-card">
        <div className="cs-badge">Coming Soon</div>
        <h1 className="cs-title">AI 3D Generator</h1>
        <p className="cs-subtitle">
          The AI-powered 3D generation engine is being rebuilt. Soon you&apos;ll be able to
          generate full 3D models from text or images — with real PBR materials and
          production-ready geometry.
        </p>
        <div className="cs-features">
          <span className="cs-chip">Text to 3D</span>
          <span className="cs-chip">Image to 3D</span>
          <span className="cs-chip">PBR Materials</span>
          <span className="cs-chip">GLB / GLTF Export</span>
        </div>
        <button className="cs-btn" onClick={() => window.alert('We will notify you when AI 3D generation launches!')}>
          Notify Me
        </button>
        <div className="cs-foot">Stay tuned — big things are on the way.</div>
      </div>
    </div>
  )
}