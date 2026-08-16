import { useState, useRef, useCallback, useEffect } from 'react'
import * as THREE from 'three'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'

const GEMINI_API_KEY = 'AIzaSyA0zhxYU5ljqxk0mGJOoBd8zTWjdClSGTo'
const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent'

class CustomOrbitControls {
  constructor(camera, domElement) {
    this.camera = camera
    this.domElement = domElement
    this.target = new THREE.Vector3()
    this.enableDamping = true
    this.dampingFactor = 0.05
    this.rotateSpeed = 0.5
    this.zoomSpeed = 1
    this.minDistance = 1
    this.maxDistance = 100
    this.spherical = new THREE.Spherical()
    this.sphericalDelta = new THREE.Spherical()
    this.scale = 1
    this.rotateStart = new THREE.Vector2()
    this.rotateEnd = new THREE.Vector2()
    this.rotateDelta = new THREE.Vector2()
    this.state = -1
    this.STATE = { NONE: -1, ROTATE: 0, ZOOM: 1 }
    this.offset = new THREE.Vector3()
    const position = this.camera.position
    this.offset.copy(position).sub(this.target)
    this.spherical.setFromVector3(this.offset)
    this.handleMouseDown = this.onMouseDown.bind(this)
    this.handleMouseMove = this.onMouseMove.bind(this)
    this.handleMouseUp = this.onMouseUp.bind(this)
    this.handleWheel = this.onWheel.bind(this)
    this.handleContextMenu = (e) => e.preventDefault()
    this.bindEvents()
  }

  bindEvents() {
    this.domElement.addEventListener('mousedown', this.handleMouseDown)
    this.domElement.addEventListener('mousemove', this.handleMouseMove)
    this.domElement.addEventListener('mouseup', this.handleMouseUp)
    this.domElement.addEventListener('wheel', this.handleWheel)
    this.domElement.addEventListener('contextmenu', this.handleContextMenu)
  }

  onMouseDown(e) {
    e.preventDefault()
    if (e.button === 0) {
      this.state = this.STATE.ROTATE
      this.rotateStart.set(e.clientX, e.clientY)
    }
  }

  onMouseMove(e) {
    if (this.state === this.STATE.ROTATE) {
      this.rotateEnd.set(e.clientX, e.clientY)
      this.rotateDelta.subVectors(this.rotateEnd, this.rotateStart).multiplyScalar(this.rotateSpeed)
      this.sphericalDelta.theta -= (2 * Math.PI * this.rotateDelta.x) / this.domElement.clientHeight
      this.sphericalDelta.phi -= (2 * Math.PI * this.rotateDelta.y) / this.domElement.clientHeight
      this.rotateStart.copy(this.rotateEnd)
    }
  }

  onMouseUp() {
    this.state = this.STATE.NONE
  }

  onWheel(e) {
    e.preventDefault()
    if (e.deltaY < 0) this.scale /= 0.95 ** this.zoomSpeed
    else this.scale *= 0.95 ** this.zoomSpeed
  }

  update() {
    this.offset.copy(this.camera.position).sub(this.target)
    this.spherical.setFromVector3(this.offset)
    if (this.enableDamping) {
      this.spherical.theta += this.sphericalDelta.theta * this.dampingFactor
      this.spherical.phi += this.sphericalDelta.phi * this.dampingFactor
    } else {
      this.spherical.theta += this.sphericalDelta.theta
      this.spherical.phi += this.sphericalDelta.phi
    }
    this.spherical.phi = Math.max(0.01, Math.min(Math.PI - 0.01, this.spherical.phi))
    this.spherical.radius *= this.scale
    this.spherical.radius = Math.max(this.minDistance, Math.min(this.maxDistance, this.spherical.radius))
    this.offset.setFromSpherical(this.spherical)
    this.camera.position.copy(this.target).add(this.offset)
    this.camera.lookAt(this.target)
    if (this.enableDamping) {
      this.sphericalDelta.theta *= 1 - this.dampingFactor
      this.sphericalDelta.phi *= 1 - this.dampingFactor
    } else {
      this.sphericalDelta.set(0, 0, 0)
    }
    this.scale = 1
  }

  dispose() {
    this.domElement.removeEventListener('mousedown', this.handleMouseDown)
    this.domElement.removeEventListener('mousemove', this.handleMouseMove)
    this.domElement.removeEventListener('mouseup', this.handleMouseUp)
    this.domElement.removeEventListener('wheel', this.handleWheel)
    this.domElement.removeEventListener('contextmenu', this.handleContextMenu)
  }
}

let sharedRenderer = null

export default function AIGenerator() {
  const [prompt, setPrompt] = useState('')
  const [referenceData, setReferenceData] = useState(null)
  const [reference, setReference] = useState(null)
  const [iterations, setIterations] = useState(3)
  const [currentIteration, setCurrentIteration] = useState(0)
  const [isGenerating, setIsGenerating] = useState(false)
  const [status, setStatus] = useState('')
  const [code, setCode] = useState('')
  const [shots, setShots] = useState([])
  const [error, setError] = useState('')
  const [comparison, setComparison] = useState(null)
  const containerRef = useRef(null)
  const sceneRef = useRef(null)
  const cameraRef = useRef(null)
  const rendererRef = useRef(null)
  const controlsRef = useRef(null)
  const meshRef = useRef(null)
  const rafRef = useRef(null)

  const initScene = useCallback(() => {
    if (!containerRef.current) return
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    if (controlsRef.current) controlsRef.current.dispose()
    const width = containerRef.current.clientWidth
    const height = containerRef.current.clientHeight
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x1a1a2e)
    sceneRef.current = scene
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000)
    camera.position.set(5, 5, 5)
    cameraRef.current = camera
    if (!sharedRenderer) {
      sharedRenderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    }
    const renderer = sharedRenderer
    renderer.setSize(width, height)
    containerRef.current.innerHTML = ''
    containerRef.current.appendChild(renderer.domElement)
    rendererRef.current = renderer
    const controls = new CustomOrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controlsRef.current = controls
    const ambient = new THREE.AmbientLight(0xffffff, 0.5)
    scene.add(ambient)
    const directional = new THREE.DirectionalLight(0xffffff, 1)
    directional.position.set(10, 10, 10)
    scene.add(directional)
    const hemisphere = new THREE.HemisphereLight(0x4fc3f7, 0.5)
    hemisphere.position.set(-5, 5, -5)
    scene.add(hemisphere)
    const grid = new THREE.GridHelper(10, 10, 0x444444, 0x222222)
    scene.add(grid)
    const loop = () => {
      rafRef.current = requestAnimationFrame(loop)
      controls.update()
      renderer.render(scene, camera)
    }
    loop()
  }, [])

  useEffect(() => {
    initScene()
    const domElement = sharedRenderer?.domElement
    const handleLost = (e) => {
      e.preventDefault()
      console.warn('WebGL Context Lost! Cleaning up resources...')
    }
    const handleRestored = () => initScene()
    if (domElement) {
      domElement.addEventListener('webglcontextlost', handleLost, false)
      domElement.addEventListener('webglcontextrestored', handleRestored, false)
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (controlsRef.current) controlsRef.current.dispose()
      if (domElement) {
        domElement.removeEventListener('webglcontextlost', handleLost)
        domElement.removeEventListener('webglcontextrestored', handleRestored)
      }
      if (containerRef.current) containerRef.current.innerHTML = ''
    }
  }, [initScene])

  const executeCode = useCallback(
    (threeCode) => {
      if (!sceneRef.current) return
      if (meshRef.current) {
        meshRef.current.traverse((obj) => {
          if (obj.isMesh) {
            if (obj.geometry) obj.geometry.dispose()
            if (obj.material) {
              if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
              else obj.material.dispose()
            }
          }
        })
        sceneRef.current.remove(meshRef.current)
        meshRef.current = null
      }
      try {
        const fn = new Function(
          'THREE',
          'scene',
          `
        try {
          ${threeCode}
          return object;
        } catch (e) {
          console.error('Code execution error:', e);
          return null;
        }
      `
        )
        const object = fn({ ...THREE, FontLoader, TextGeometry }, sceneRef.current)
        if (object) {
          meshRef.current = object
          sceneRef.current.add(object)
        }
      } catch (e) {
        setError(`Code execution error: ${e.message}`)
      }
    },
    []
  )

  const captureShot = useCallback(
    (angle = 0) =>
      new Promise((resolve) => {
        if (!rendererRef.current || !sceneRef.current || !cameraRef.current || !meshRef.current) {
          resolve(null)
          return
        }
        const prevY = meshRef.current.rotation.y
        meshRef.current.rotation.y = angle
        rendererRef.current.render(sceneRef.current, cameraRef.current)
        const dataUrl = rendererRef.current.domElement.toDataURL('image/png')
        meshRef.current.rotation.y = prevY
        resolve(dataUrl)
      }),
    []
  )

  const captureAll = useCallback(async () => {
    const results = []
    const angles = [0, Math.PI / 2, Math.PI, Math.PI * 1.5]
    for (const angle of angles) {
      const shot = await captureShot(angle)
      if (shot) results.push(shot)
      await new Promise((r) => setTimeout(r, 100))
    }
    return results
  }, [captureShot])

  const callGemini = async (messages) => {
    const contents = messages.map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: m.content.map((part) =>
        part.type === 'text'
          ? { text: part.text }
          : part.type === 'image'
            ? { inlineData: { mimeType: part.source.media_type, data: part.source.data } }
            : { text: '' }
      ),
    }))
    const res = await fetch(`${GEMINI_ENDPOINT}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents, generationConfig: { maxOutputTokens: 8192 } }),
    })
    if (!res.ok) throw new Error(`API error: ${res.status}`)
    const data = await res.json()
    return data.candidates[0].content.parts[0].text || ''
  }

  const generateInitial = async () => {
    const content = []
    if (referenceData) {
      content.push({
        type: 'text',
        text: 'Here is the reference image I want you to recreate as a 3D model:',
      })
      content.push({
        type: 'image',
        source: { type: 'base64', media_type: referenceData.type, data: referenceData.data },
      })
    }
    content.push({
      type: 'text',
      text: `Generate Three.js code to create a 3D representation of: "${prompt}"\n\nIMPORTANT: Return ONLY the JavaScript code, no markdown, no explanation.\n\nThe code should:\n1. Create a variable called 'object' that is a THREE.Group or THREE.Mesh\n2. Use only built-in THREE.js geometries and materials\n3. Match the reference image as closely as possible\n4. Include any necessary child meshes in the group\n5. Center the object at origin\n6. Make the object a reasonable size (fits in a 5x5x5 box)\n\nExample format:\nconst object = new THREE.Group();\nconst geometry = new THREE.BoxGeometry(1, 1, 1);\nconst material = new THREE.MeshStandardMaterial({ color: 0x00ff00 });\nconst mesh = new THREE.Mesh(geometry, material);\nobject.add(mesh);\n\nNow generate the code for: "${prompt}"`,
    })
    return await callGemini([{ role: 'user', content }])
  }

  const improve = async (currentShots, currentCode, iteration) => {
    const content = []
    if (referenceData) {
      content.push({
        type: 'text',
        text: '## REFERENCE IMAGE (TARGET)\nThis is the original reference image:',
      })
      content.push({
        type: 'image',
        source: { type: 'base64', media_type: referenceData.type, data: referenceData.data },
      })
    }
    content.push({
      type: 'text',
      text: `## CURRENT 3D RENDER (Iteration ${iteration})\nHere are screenshots of the current 3D model:`,
    })
    for (let i = 0; i < currentShots.length; i++) {
      const base64 = currentShots[i].split(',')[1]
      content.push({
        type: 'image',
        source: { type: 'base64', media_type: 'image/png', data: base64 },
      })
    }
    content.push({
      type: 'text',
      text: `## TASK: Compare and Improve\n\nObject description: "${prompt}"\n\nCurrent Three.js code:\n\`\`\`javascript\n${currentCode}\n\`\`\`\n\nAnalyze the current render and suggest improvements to make it look more like the target. Then provide IMPROVED Three.js code that addresses these differences. Return ONLY code inside a \`\`\`javascript block.`,
    })
    const result = await callGemini([{ role: 'user', content }])
    if (currentShots.length > 0 && setComparison) {
      setComparison({ reference, current: currentShots[0], iteration })
    }
    return result
  }

  const extractCode = (text) => {
    const match = text.match(/```(?:javascript|js)?\s*([\s\S]*?)```/)
    if (match) return match[1].trim()
    const fallback = text.match(/(const\s+object\s*=[\s\S]*?)(?=\n\n|$)/)
    if (fallback) return fallback[1].trim()
    return text.includes('THREE.') && text.includes('object') ? text.trim() : null
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt')
      return
    }
    setIsGenerating(true)
    setError('')
    setShots([])
    setCurrentIteration(0)
    setComparison(null)
    try {
      setStatus('Analyzing reference and generating initial 3D model...')
      const initialResponse = await generateInitial()
      let currentCode = extractCode(initialResponse) || initialResponse
      setCode(currentCode)
      executeCode(currentCode)
      await new Promise((r) => setTimeout(r, 500))
      for (let i = 0; i < iterations; i++) {
        setCurrentIteration(i + 1)
        setStatus(`Iteration ${i + 1}/${iterations}: Capturing screenshots...`)
        const newShots = await captureAll()
        if (newShots.length === 0) continue
        setStatus(`Iteration ${i + 1}/${iterations}: Comparing to reference image...`)
        const improved = extractCode(await improve(newShots, currentCode, i + 1))
        if (improved && improved !== currentCode) {
          currentCode = improved
          setCode(improved)
          setStatus(`Iteration ${i + 1}/${iterations}: Applying improvements...`)
          executeCode(improved)
          await new Promise((r) => setTimeout(r, 500))
        }
      }
      setStatus('Generation complete!')
    } catch (e) {
      setError(`Generation failed: ${e.message}`)
      setStatus('')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="ai-container">
      <style>{`
        .ai-container { background-color: #111827; color: #fff; padding: 1.5rem; height: 100%; overflow-y: auto; font-family: system-ui, sans-serif; box-sizing: border-box; }
        .ai-wrapper { max-width: 80rem; margin: 0 auto; }
        .ai-title { font-size: 1.875rem; font-weight: bold; text-align: center; margin-bottom: 0.5rem; background: linear-gradient(to right, #60a5fa, #a855f7); -webkit-background-clip: text; color: transparent; }
        .ai-subtitle { text-align: center; color: #9ca3af; margin-bottom: 1.5rem; font-size: 0.875rem; }
        .ai-grid { display: grid; grid-template-columns: 1fr; gap: 1rem; }
        @media (min-width: 1024px) { .ai-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        .ai-panel { display: flex; flex-direction: column; gap: 1rem; }
        .ai-card { background-color: #1f2937; border-radius: 0.5rem; padding: 1rem; }
        .ai-label { display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 0.5rem; }
        .ai-input { width: 100%; background-color: #374151; border-radius: 0.5rem; padding: 0.75rem; color: #fff; border: 1px solid transparent; box-sizing: border-box; font-family: inherit; }
        .ai-input:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 2px rgba(59,130,246,0.5); }
        .ai-file { width: 100%; font-size: 0.875rem; color: #9ca3af; }
        .ai-file::file-selector-button { margin-right: 1rem; padding: 0.5rem 1rem; border-radius: 0.5rem; border: none; background-color: #2563eb; color: #fff; cursor: pointer; transition: background 0.2s; }
        .ai-file::file-selector-button:hover { background-color: #1d4ed8; }
        .ai-range { width: 100%; accent-color: #3b82f6; }
        .ai-btn { width: 100%; padding: 0.75rem; border-radius: 0.5rem; font-weight: 600; cursor: pointer; border: none; transition: background 0.2s; background: linear-gradient(to right, #3b82f6, #9333ea); color: #fff; }
        .ai-btn:disabled { background: #4b5563; cursor: not-allowed; color: #9ca3af; }
        .ai-btn:not(:disabled):hover { background: linear-gradient(to right, #2563eb, #7e22ce); }
        .ai-status-box { background: rgba(30,58,138,0.5); border: 1px solid #1d4ed8; border-radius: 0.5rem; padding: 1rem; margin-top: 1rem; display: flex; align-items: center; gap: 0.75rem; }
        .ai-error-box { background: rgba(127,29,29,0.5); border: 1px solid #b91c1c; border-radius: 0.5rem; padding: 1rem; color: #fecaca; font-size: 0.875rem; margin-top: 1rem; }
        .ai-spinner { width: 1.25rem; height: 1.25rem; border: 2px solid #60a5fa; border-top-color: transparent; border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .ai-canvas-header { background-color: #374151; padding: 0.5rem 1rem; font-size: 0.875rem; font-weight: 500; border-radius: 0.5rem 0.5rem 0 0; }
        .ai-canvas { width: 100%; aspect-ratio: 1/1; min-height: 350px; border-radius: 0 0 0.5rem 0.5rem; background: #000; }
        .ai-comparison-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
        .ai-img-preview { width: 100%; border-radius: 0.25rem; border: 1px solid #4b5563; max-height: 8rem; object-fit: contain; background: #000; }
        .ai-code-box { background-color: #111827; padding: 1rem; color: #4ade80; font-family: monospace; font-size: 0.75rem; overflow-x: auto; max-height: 12rem; overflow-y: auto; border-radius: 0 0 0.5rem 0.5rem; margin: 0; }
        .ai-code-top { background-color: #374151; padding: 0.5rem 1rem; font-size: 0.875rem; font-weight: 500; display: flex; justify-content: space-between; align-items: center; border-radius: 0.5rem 0.5rem 0 0; }
        .ai-copy-btn { background-color: #4b5563; color: #fff; border: none; padding: 0.25rem 0.5rem; border-radius: 0.25rem; cursor: pointer; font-size: 0.75rem; }
        .ai-copy-btn:hover { background-color: #6b7280; }
      `}</style>
      <div className="ai-wrapper">
        <h1 className="ai-title">Three.js AI Generator</h1>
        <p className="ai-subtitle">
          Upload a reference image and watch Gemini iteratively refine the 3D model to match it
        </p>
        <div className="ai-grid">
          <div className="ai-panel">
            <div className="ai-card">
              <label className="ai-label">Describe the object</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., A cute low-poly fox sitting down"
                className="ai-input"
                rows={3}
              />
            </div>
            <div className="ai-card">
              <label className="ai-label" style={{ marginBottom: '0.5rem' }}>
                Reference Image <span style={{ color: '#60a5fa' }}>(recommended)</span>
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const files = e.target.files
                  if (files && files[0]) {
                    const reader = new FileReader()
                    reader.onload = (ev) => {
                      const result = ev.target.result
                      setReference(result)
                      setReferenceData({ type: files[0].type, data: result.split(',')[1] })
                    }
                    reader.readAsDataURL(files[0])
                  }
                }}
                className="ai-file"
              />
              {reference && (
                <div style={{ marginTop: '0.75rem' }}>
                  <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.25rem' }}>Reference:</p>
                  <img src={reference} alt="Reference" className="ai-img-preview" />
                </div>
              )}
            </div>
            <div className="ai-card">
              <label className="ai-label">
                Refinement Iterations: {iterations}
              </label>
              <input
                type="range"
                min={1}
                max={5}
                value={iterations}
                onChange={(e) => setIterations(parseInt(e.target.value))}
                className="ai-range"
              />
            </div>
            <button onClick={handleGenerate} disabled={isGenerating || !prompt.trim()} className="ai-btn">
              {isGenerating ? 'Generating...' : 'Generate 3D Model'}
            </button>
            {status && (
              <div className="ai-status-box">
                <div className="ai-spinner" />
                <span style={{ fontSize: '0.875rem' }}>{status}</span>
              </div>
            )}
            {error && <div className="ai-error-box">{error}</div>}
          </div>

          <div className="ai-panel">
            <div>
              <div className="ai-canvas-header">3D Preview (drag to rotate, scroll to zoom)</div>
              <div ref={containerRef} className="ai-canvas" />
            </div>
            {comparison && comparison.reference && (
              <div className="ai-card">
                <h3 style={{ fontSize: '0.875rem', fontWeight: 500, color: '#a855f7', marginBottom: '0.75rem' }}>
                  Comparison - Iteration {comparison.iteration}
                </h3>
                <div className="ai-comparison-grid">
                  <div>
                    <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.25rem' }}>Reference</p>
                    <img src={comparison.reference} alt="Reference" className="ai-img-preview" />
                  </div>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.25rem' }}>Current Render</p>
                    <img src={comparison.current} alt="Current" className="ai-img-preview" />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="ai-panel">
            {code && (
              <div>
                <div className="ai-code-top">
                  <span>Generated Code</span>
                  <button onClick={() => navigator.clipboard.writeText(code)} className="ai-copy-btn">
                    Copy
                  </button>
                </div>
                <pre className="ai-code-box">{code}</pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
