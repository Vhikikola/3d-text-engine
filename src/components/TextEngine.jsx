import { useState, useRef, useMemo, useEffect, useCallback, Suspense } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { Text3D, OrbitControls, Bounds, Environment, Center, Outlines, MeshTransmissionMaterial } from '@react-three/drei'
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js'
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import Sidebar from './Sidebar.jsx'
import LoadingIndicator from './LoadingIndicator.jsx'
import FontErrorBoundary from './FontErrorBoundary.jsx'
import ResponsiveScale from './ResponsiveScale.jsx'
import RecordButton from './RecordButton.jsx'
import MatcapMaterial from './MatcapMaterial.jsx'
import PBRMaterial from './PBRMaterial.jsx'
import VisualEffects from './Effects.jsx'
import { TEXTURES } from '../lib/textures.js'
import { exportHighResImage } from '../lib/exportImage.js'
import { setController, stateFromURL, syncURL } from '../lib/controller.js'

const FALLBACK_FONT = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/fonts/helvetiker_bold.typeface.json'
const GOTHIC_FONT = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/fonts/optimer_bold.typeface.json'

export default function TextEngine() {
  const [text, setText] = useState('REACT 3D')
  const [fontData, setFontData] = useState(FALLBACK_FONT)
  const [color, setColor] = useState('#ffd700')
  const [metalness, setMetalness] = useState(1)
  const [roughness, setRoughness] = useState(0.15)
  const [clearcoat, setClearcoat] = useState(0.8)
  const [wireframe, setWireframe] = useState(false)
  const [useGradient, setUseGradient] = useState(false)
  const [gradientStart, setGradientStart] = useState('#ffd700')
  const [gradientEnd, setGradientEnd] = useState('#ff00cc')
  const [gradientType, setGradientType] = useState('linear')
  const [gradientScale, setGradientScale] = useState(200)
  const [gradientAngle, setGradientAngle] = useState(90)
  const [depth, setDepth] = useState(3)
  const [bevelSize, setBevelSize] = useState(0.15)
  const [size, setSize] = useState(10)
  const [letterSpacing, setLetterSpacing] = useState(0)
  const [lineHeight, setLineHeight] = useState(1.2)
  const [bgColor, setBgColor] = useState('#0a0a0a')
  const [materialType, setMaterialType] = useState('physical')
  const [transmission, setTransmission] = useState(1)
  const [ior, setIor] = useState(1.5)
  const [thickness, setThickness] = useState(0.5)
  const [matcapIndex, setMatcapIndex] = useState(0)
  const [strokeEnabled, setStrokeEnabled] = useState(false)
  const [strokeColor, setStrokeColor] = useState('#000000')
  const [strokeThickness, setStrokeThickness] = useState(0.04)
  const [autoRotate, setAutoRotate] = useState(false)
  const [envPreset, setEnvPreset] = useState('city')
  const [envIntensity, setEnvIntensity] = useState(0.2)
  const [customEnvMap, setCustomEnvMap] = useState(null)
  const [textureStyle, setTextureStyle] = useState('none')
  const [transparentBg, setTransparentBg] = useState(true)
  const [customTexture, setCustomTexture] = useState(null)
  const [customNormalMap, setCustomNormalMap] = useState(null)
  const [customRoughnessMap, setCustomRoughnessMap] = useState(null)
  const [textureScale, setTextureScale] = useState(1)
  const [customDisplacementMap, setCustomDisplacementMap] = useState(null)
  const [displacementScale, setDisplacementScale] = useState(0.2)
  const [embossScale, setEmbossScale] = useState(0.1)
  const [customAoMap, setCustomAoMap] = useState(null)
  const [useLayeredStroke, setUseLayeredStroke] = useState(false)
  const [layeredStrokeColor, setLayeredStrokeColor] = useState('#ffffff')
  const [layeredStrokeThickness, setLayeredStrokeThickness] = useState(0.05)
  const [layeredStrokeOffsetZ, setLayeredStrokeOffsetZ] = useState(0.05)
  const [layeredStrokeOffsetX, setLayeredStrokeOffsetX] = useState(0)
  const [layeredStrokeOffsetY, setLayeredStrokeOffsetY] = useState(0)
  const [lightAngle, setLightAngle] = useState(0.5)
  const [lightTilt, setLightTilt] = useState(10)
  const [isExporting, setIsExporting] = useState(false)
  const [effectsEnabled, setEffectsEnabled] = useState(true)
  const [bloom, setBloom] = useState(true)
  const [godRays, setGodRays] = useState(false)
  const [chromaticAberration, setChromaticAberration] = useState(false)
  const [vignette, setVignette] = useState(true)
  const [contactShadows, setContactShadows] = useState(true)
  const [stars, setStars] = useState(false)
  const [sparkles, setSparkles] = useState(false)

  const textMeshRef = useRef(null)
  const glRef = useRef(null)

  const hasVisibleText = text && text.trim().length > 0

  const lightPosition = useMemo(
    () => [Math.sin(lightAngle) * 10, lightTilt, Math.cos(lightAngle) * 10],
    [lightAngle, lightTilt]
  )

  const gradientTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.wrapS = THREE.RepeatWrapping
    texture.wrapT = THREE.RepeatWrapping
    return { canvas, texture }
  }, [])

  useEffect(() => {
    if (!useGradient) return
    const { canvas, texture } = gradientTexture
    const ctx = canvas.getContext('2d')
    let gradient
    if (gradientType === 'linear') {
      const angle = ((gradientAngle - 90) * Math.PI) / 180
      const x1 = 256 + Math.cos(angle) * 256
      const y1 = 256 + Math.sin(angle) * 256
      const x2 = 256 - Math.cos(angle) * 256
      const y2 = 256 - Math.sin(angle) * 256
      gradient = ctx.createLinearGradient(x1, y1, x2, y2)
      gradient.addColorStop(0, gradientStart)
      gradient.addColorStop(1, gradientEnd)
    } else if (gradientType === 'radial') {
      gradient = ctx.createRadialGradient(256, 256, 0, 256, 256, 512 / 2)
      gradient.addColorStop(0, gradientStart)
      gradient.addColorStop(1, gradientEnd)
    } else if (gradientType === 'reflection') {
      gradient = ctx.createLinearGradient(0, 0, 512, 0)
      gradient.addColorStop(0, gradientStart)
      gradient.addColorStop(0.5, gradientEnd)
      gradient.addColorStop(1, gradientStart)
    } else if (gradientType === 'spiral') {
      gradient = ctx.createConicGradient
        ? ctx.createConicGradient(0, 256, 256)
        : ctx.createLinearGradient(0, 0, 512, 512)
      for (let i = 0; i <= 10; i++) {
        gradient.addColorStop(i / 10, i % 2 === 0 ? gradientStart : gradientEnd)
      }
    }
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 512, 512)
    const repeat = 100 / gradientScale
    texture.repeat.set(repeat, repeat)
    texture.needsUpdate = true
  }, [useGradient, gradientStart, gradientEnd, gradientType, gradientScale, gradientAngle, gradientTexture])

  const applyUVs = useCallback((mesh) => {
    if (!mesh || !mesh.geometry) return
    const geometry = mesh.geometry
    if (!geometry.attributes.position) return
    geometry.computeBoundingBox()
    const { min, max } = geometry.boundingBox
    const size = new THREE.Vector3().subVectors(max, min)
    const sx = size.x === 0 ? 0.001 : size.x
    const sy = size.y === 0 ? 0.001 : size.y
    const positions = geometry.attributes.position.array
    const uvs = new Float32Array((positions.length / 3) * 2)
    for (let i = 0; i < positions.length / 3; i++) {
      uvs[i * 2] = (positions[i * 3] - min.x) / sx
      uvs[i * 2 + 1] = (positions[i * 3 + 1] - min.y) / sy
    }
    geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
    geometry.setAttribute('uv2', new THREE.BufferAttribute(uvs, 2))
    geometry.attributes.uv.needsUpdate = true
    geometry.attributes.uv2.needsUpdate = true
  }, [])

  const handleJsonFontUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (!file.name.endsWith('.json')) {
        alert('Please upload a valid Typeface JSON font file.')
        return
      }
      setFontData(URL.createObjectURL(file))
    }
  }

  const handleTtfUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    new TTFLoader().load(
      url,
      (font) => {
        setFontData(font)
        URL.revokeObjectURL(url)
      },
      undefined,
      (err) => {
        console.error('TTF Loading Error:', err)
        alert("Failed to load or parse the TTF font file. Please ensure it's a valid file.")
        URL.revokeObjectURL(url)
      }
    )
  }

  useEffect(() => {
    const fontUrl = fontData
    return () => {
      if (typeof fontUrl === 'string' && fontUrl.startsWith('blob:')) {
        URL.revokeObjectURL(fontUrl)
      }
    }
  }, [fontData])

  const handleEnvUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    new EXRLoader().load(
      url,
      (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping
        setCustomEnvMap(texture)
        setEnvPreset('custom')
      },
      undefined,
      (err) => {
        console.error('Error loading EXR:', err)
        alert('Could not load this Environment map. Make sure it is a valid .exr image.')
      }
    )
  }

  useEffect(() => {
    let active = true
    if (textureStyle === 'none' || !TEXTURES[textureStyle]) {
      setCustomTexture(null)
      setCustomNormalMap(null)
      setCustomRoughnessMap(null)
      setCustomDisplacementMap(null)
      setCustomAoMap(null)
      return
    }
    const loader = new THREE.TextureLoader()
    const maps = TEXTURES[textureStyle]
    const load = (url, setter, colorSpace = false) => {
      if (!url) {
        setter(null)
        return
      }
      loader.load(
        url,
        (texture) => {
          if (active) {
            if (colorSpace) texture.colorSpace = THREE.SRGBColorSpace
            setter(texture)
          }
        },
        undefined,
        (err) => console.warn(`Failed to load texture: ${url}`, err)
      )
    }
    load(maps.color, setCustomTexture, true)
    load(maps.normal, setCustomNormalMap)
    load(maps.roughness, setCustomRoughnessMap)
    load(maps.displacement, setCustomDisplacementMap)
    load(maps.AO, setCustomAoMap)
    return () => {
      active = false
    }
  }, [textureStyle])

  useEffect(() => {
    ;[customTexture, customNormalMap, customRoughnessMap, customDisplacementMap, customAoMap].forEach((texture) => {
      if (texture) {
        texture.wrapS = THREE.RepeatWrapping
        texture.wrapT = THREE.RepeatWrapping
        texture.repeat.set(textureScale, textureScale)
        texture.needsUpdate = true
      }
    })
  }, [textureScale, customTexture, customNormalMap, customRoughnessMap, customDisplacementMap, customAoMap])

  const handleHighResExport = async (res) => {
    if (!glRef.current || isExporting || !hasVisibleText) return
    setIsExporting(true)
    await new Promise((r) => setTimeout(r, 50))
    const { gl, scene, camera } = glRef.current
    try {
      await exportHighResImage(gl, scene, camera, res)
    } catch (err) {
      console.error(err)
      alert(err.message)
    } finally {
      setIsExporting(false)
    }
  }

  const handleGLTFExport = () => {
    if (!textMeshRef.current || !hasVisibleText) return
    new GLTFExporter().parse(
      textMeshRef.current,
      (gltf) => {
        const output = JSON.stringify(gltf, null, 2)
        const blob = new Blob([output], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        a.download = 'React-3D-Text.gltf'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      },
      (err) => console.error('Error exporting GLTF:', err),
      { binary: false }
    )
  }

  const handleBatchExport = async () => {
    if (!hasVisibleText || !glRef.current) return
    const themes = [
      { name: 'Gold', color: '#ffd700', metalness: 1, roughness: 0.15 },
      { name: 'Neon-Pink', color: '#ff00cc', metalness: 0.1, roughness: 0.4 },
      { name: 'Cyber-Blue', color: '#00eeff', metalness: 0.8, roughness: 0.1 },
      { name: 'Obsidian', color: '#111111', metalness: 0.9, roughness: 0.05 },
    ]
    const original = { color, metalness, roughness, useGradient }
    setUseGradient(false)
    setIsExporting(true)
    for (const theme of themes) {
      setColor(theme.color)
      setMetalness(theme.metalness)
      setRoughness(theme.roughness)
      await new Promise((r) => setTimeout(r, 300))
      const { gl, scene, camera } = glRef.current
      gl.render(scene, camera)
      const dataUrl = gl.domElement.toDataURL('image/png')
      const a = document.createElement('a')
      a.href = dataUrl
      a.download = `React-3D-Render-${theme.name}.png`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(dataUrl)
    }
    setIsExporting(false)
    setColor(original.color)
    setMetalness(original.metalness)
    setRoughness(original.roughness)
    setUseGradient(original.useGradient)
  }

  const applyGothicFirePreset = () => {
    setText('GOTHIC FIRE')
    setFontData(GOTHIC_FONT)
    setUseGradient(false)
    setMaterialType('matcap')
    setMatcapIndex(11)
    setColor('#ff4400')
    setDepth(7.5)
    setBevelSize(0.12)
    setSize(14)
    setStrokeEnabled(true)
    setStrokeColor('#000000')
    setStrokeThickness(0.04)
    setWireframe(false)
    setAutoRotate(true)
    setEnvPreset('night')
    setEnvIntensity(0.8)
    document.body.style.background = '#d60000'
  }

  const states = {
    text,
    fontData,
    color,
    metalness,
    roughness,
    clearcoat,
    wireframe,
    useGradient,
    gradientStart,
    gradientEnd,
    gradientType,
    gradientScale,
    gradientAngle,
    depth,
    bevelSize,
    size,
    letterSpacing,
    lineHeight,
    bgColor,
    materialType,
    transmission,
    ior,
    thickness,
    strokeEnabled,
    strokeColor,
    strokeThickness,
    autoRotate,
    envPreset,
    envIntensity,
    textureStyle,
    customTexture,
    customNormalMap,
    customRoughnessMap,
    textureScale,
    customDisplacementMap,
    displacementScale,
    embossScale,
    customAoMap,
    useLayeredStroke,
    layeredStrokeColor,
    layeredStrokeThickness,
    layeredStrokeOffsetZ,
    layeredStrokeOffsetX,
    layeredStrokeOffsetY,
    isExporting,
    hasVisibleText,
    lightAngle,
    lightTilt,
    transparentBg,
    effectsEnabled,
    bloom,
    godRays,
    chromaticAberration,
    vignette,
    contactShadows,
    stars,
    sparkles,
  }

  const setters = {
    setText,
    setFontData,
    setColor,
    setMetalness,
    setRoughness,
    setClearcoat,
    setWireframe,
    setUseGradient,
    setGradientStart,
    setGradientEnd,
    setGradientType,
    setGradientScale,
    setGradientAngle,
    setDepth,
    setBevelSize,
    setSize,
    setLetterSpacing,
    setLineHeight,
    setBgColor,
    setMaterialType,
    setTransmission,
    setLightAngle,
    setLightTilt,
    setIor,
    setThickness,
    setStrokeEnabled,
    setStrokeColor,
    setStrokeThickness,
    setAutoRotate,
    setEnvPreset,
    setEnvIntensity,
    setTextureStyle,
    setTextureScale,
    setDisplacementScale,
    setEmbossScale,
    handleJsonFontUpload,
    handleTtfUpload,
    handleEnvUpload,
    handleHighResExport,
    handleGLTFExport,
    handleBatchExport,
    applyGothicFirePreset,
    setUseLayeredStroke,
    setLayeredStrokeColor,
    setLayeredStrokeThickness,
    setLayeredStrokeOffsetZ,
    setLayeredStrokeOffsetX,
    setLayeredStrokeOffsetY,
    setMatcapIndex,
    setTransparentBg,
    setEffectsEnabled,
    setBloom,
    setGodRays,
    setChromaticAberration,
    setVignette,
    setContactShadows,
    setStars,
    setSparkles,
  }

  // Expose an AI / remote-control API + listen on a BroadcastChannel.
  useEffect(() => {
    setController(setters)
  }, [setters])

  // Apply URL params (e.g. ?text=HELLO&size=14) on first load.
  useEffect(() => {
    const patch = stateFromURL()
    const keys = Object.keys(patch)
    if (keys.length > 0) {
      for (const [key, value] of Object.entries(patch)) {
        const setter = setters[`set${key.charAt(0).toUpperCase()}${key.slice(1)}`]
        if (typeof setter === 'function') setter(value)
      }
      if (patch.bgColor) document.body.style.background = patch.bgColor
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep the URL in sync so a generated state can be shared / re-requested.
  useEffect(() => {
    syncURL(states)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [states])

  const fontKey = typeof fontData === 'string' ? fontData : 'custom'

  return (
    <div className="app-container">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');
        body { margin: 0; background-color: ${bgColor}; color: #e2e8f0; font-family: 'Inter', sans-serif; overflow: hidden; transition: background-color 0.3s ease; }
        .app-container { display: flex; height: 100%; width: 100%; }
        .sidebar { width: 360px; background: rgba(15, 15, 20, 0.85); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); padding: 24px; border-right: 1px solid rgba(255,255,255,0.05); display: flex; flex-direction: column; gap: 20px; overflow-y: auto; z-index: 10; }
        .sidebar::-webkit-scrollbar { width: 6px; }
        .sidebar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .sidebar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
        .app-header { margin-bottom: 10px; }
        h2 { margin: 0; font-size: 22px; color: #fff; font-weight: 800; letter-spacing: 0.5px; background: linear-gradient(135deg, #f39c12 0%, #ff00cc 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        p.subtitle { margin: 4px 0 0 0; font-size: 12px; color: #888; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
        .control-group { background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 14px; padding: 20px; display: flex; flex-direction: column; gap: 14px; transition: border-color 0.2s; }
        .control-group:hover { border-color: rgba(255, 255, 255, 0.1); }
        .slider-header { display: flex; justify-content: space-between; font-size: 11px; color: #aaa; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        .slider-header span:last-child { color: #f39c12; font-family: monospace; font-size: 13px; }
        textarea, select { padding: 12px 14px; background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.1); color: #fff; border-radius: 8px; font-size: 14px; width: 100%; box-sizing: border-box; transition: all 0.2s; font-family: 'Inter', sans-serif; }
        textarea:focus, select:focus { outline: none; border-color: #f39c12; box-shadow: 0 0 0 3px rgba(243, 156, 18, 0.15); }
        textarea { resize: vertical; min-height: 80px; text-align: center; font-weight: 800; font-size: 24px; letter-spacing: 1px; }
        input[type="range"] { -webkit-appearance: none; width: 100%; background: transparent; }
        input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; height: 16px; width: 16px; border-radius: 50%; background: #f39c12; cursor: pointer; margin-top: -6px; box-shadow: 0 0 10px rgba(243, 156, 18, 0.5); }
        input[type="range"]::-webkit-slider-runnable-track { width: 100%; height: 4px; cursor: pointer; background: rgba(255,255,255,0.1); border-radius: 2px; }
        input[type="range"]:focus { outline: none; }
        input[type="color"] { -webkit-appearance: none; width: 100%; height: 40px; padding: 0; border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; cursor: pointer; background: none; overflow: hidden; }
        input[type="color"]::-webkit-color-swatch-wrapper { padding: 0; }
        input[type="color"]::-webkit-color-swatch { border: none; border-radius: 8px; }
        .file-upload-wrapper { position: relative; overflow: hidden; display: inline-block; background: rgba(255,255,255,0.05); border-radius: 8px; text-align: center; border: 1px dashed rgba(255,255,255,0.2); cursor: pointer; transition: all 0.2s; }
        .file-upload-wrapper:hover { background: rgba(255,255,255,0.08); border-color: #f39c12; }
        .file-upload-wrapper input[type="file"] { position: absolute; top: 0; right: 0; opacity: 0; cursor: pointer; height: 100%; }
        .file-upload-wrapper span { display: block; padding: 12px; font-size: 12px; color: #fff; font-weight: 600; }
        label.toggle { display: flex; align-items: center; gap: 10px; font-size: 13px; color: #eee; cursor: pointer; user-select: none; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        input[type="checkbox"] { width: 18px; height: 18px; accent-color: #f39c12; cursor: pointer; }
        .preset-btn { background: linear-gradient(45deg, #d60000, #ff5e00); color: white; padding: 12px 20px; border-radius: 8px; border: none; font-weight: 800; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; cursor: pointer; box-shadow: 0 4px 15px rgba(214, 0, 0, 0.4); transition: transform 0.2s, box-shadow 0.2s; }
        .preset-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(214, 0, 0, 0.6); }
        .primary-btn { background: #fff; color: #000; padding: 16px 20px; border-radius: 10px; border: none; font-weight: 800; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; cursor: pointer; box-shadow: 0 4px 15px rgba(255, 255, 255, 0.1); transition: transform 0.2s, box-shadow 0.2s; margin-bottom: 10px; }
        .primary-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(255, 255, 255, 0.3); background: #f0f0f0; }
        .canvas-container { flex-grow: 1; position: relative; background-color: ${bgColor}; background-image: radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px); background-size: 24px 24px; transition: background-color 0.3s; }

        .export-options { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
        .export-btn { background: #fff; color: #000; padding: 12px 0; border-radius: 8px; border: none; font-weight: 800; font-size: 14px; cursor: pointer; transition: all 0.2s; }
        .export-btn:hover:not(:disabled) { background: #f0f0f0; transform: translateY(-1px); }
        .export-btn:disabled { background: #555; color: #888; cursor: not-allowed; }
        .export-status { font-size: 12px; text-align: center; color: #f39c12; margin-top: 10px; font-weight: 600; }

        .font-library { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 8px; margin-bottom: 10px; }
        .font-btn { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: #fff; padding: 10px; border-radius: 8px; cursor: pointer; transition: all 0.2s; font-size: 12px; font-weight: 600; }
        .font-btn:hover { background: rgba(255,255,255,0.1); border-color: rgba(255,255,255,0.2); }
        .font-btn.active { background: #f39c12; color: #000; border-color: #f39c12; }

        @media (max-width: 768px) {
          .app-container {
            flex-direction: column;
          }
          .sidebar {
            width: 100%;
            height: 45vh;
            border-right: none;
            border-top: 1px solid rgba(255,255,255,0.05);
            flex-shrink: 0;
          }
        }
      `}</style>

      <Sidebar states={states} setters={setters} />

      <main className="canvas-container">
        <Canvas
          dpr={[1, 2]}
          gl={{ preserveDrawingBuffer: true, toneMappingExposure: 0.4, antialias: true, precision: 'highp' }}
          camera={{ position: [0, 0, 30], fov: 45 }}
          onCreated={(state) => (glRef.current = state)}
        >
          {!transparentBg && <color attach="background" args={[bgColor]} />}
          <Suspense fallback={<LoadingIndicator />}>
            {envPreset === 'custom' ? (
              customEnvMap ? (
                <Environment map={customEnvMap} environmentIntensity={envIntensity} />
              ) : (
                <Environment preset="studio" environmentIntensity={envIntensity} />
              )
            ) : envPreset === 'favorite' ? (
              <Environment files="/favorite.exr" environmentIntensity={envIntensity} />
            ) : (
              <Environment preset={envPreset} environmentIntensity={envIntensity} />
            )}
            <Bounds fit clip observe margin={1.2}>
              <ResponsiveScale>
                <Center>
                  {hasVisibleText ? (
                    <group>
                      <FontErrorBoundary key={fontKey}>
                        {useLayeredStroke && (
                          <Text3D
                            key={`stroke-${text}-${size}-${depth}-${bevelSize}-${letterSpacing}-${lineHeight}-${fontKey}-${layeredStrokeThickness}`}
                            font={fontData}
                            size={size}
                            height={depth}
                            curveSegments={12}
                            bevelEnabled
                            bevelThickness={bevelSize * 1.5}
                            bevelSize={bevelSize + layeredStrokeThickness}
                            bevelSegments={8}
                            letterSpacing={letterSpacing}
                            lineHeight={lineHeight}
                            position={[layeredStrokeOffsetX, layeredStrokeOffsetY, -layeredStrokeOffsetZ]}
                          >
                            {text}
                            <meshPhysicalMaterial
                              color={layeredStrokeColor}
                              metalness={0.5}
                              roughness={0.1}
                              clearcoat={0.8}
                              clearcoatRoughness={0.1}
                              wireframe={wireframe}
                            />
                          </Text3D>
                        )}
                        <Text3D
                          ref={textMeshRef}
                          font={fontData}
                          size={size}
                          height={depth}
                          curveSegments={12}
                          bevelEnabled
                          bevelThickness={bevelSize * 1.5}
                          bevelSize={bevelSize}
                          bevelSegments={8}
                          letterSpacing={letterSpacing}
                          lineHeight={lineHeight}
                          onUpdate={applyUVs}
                        >
                          {text}
                          {useGradient ? (
                            <PBRMaterial
                              metalness={metalness}
                              roughness={roughness}
                              clearcoat={clearcoat}
                              texture={gradientTexture.texture}
                              wireframe={wireframe}
                            />
                          ) : materialType === 'glass' ? (
                            <MeshTransmissionMaterial
                              backside
                              samples={4}
                              thickness={thickness}
                              chromaticAberration={0.025}
                              anisotropy={0.1}
                              distortion={0.1}
                              distortionScale={0.1}
                              temporalDistortion={0.2}
                              clearcoat={clearcoat}
                              attenuationDistance={0.5}
                              attenuationColor={color}
                              color={color}
                              ior={ior}
                              map={customTexture}
                              normalMap={customNormalMap}
                              roughnessMap={customRoughnessMap}
                              displacementMap={customDisplacementMap}
                              displacementScale={displacementScale}
                              bumpMap={customDisplacementMap}
                              bumpScale={embossScale}
                              aoMap={customAoMap}
                              transmission={transmission}
                              metalness={metalness}
                              roughness={roughness}
                              wireframe={wireframe}
                            />
                          ) : materialType === 'matcap' ? (
                            <MatcapMaterial matcapIndex={matcapIndex} color={color} wireframe={wireframe} />
                          ) : (
                            <meshPhysicalMaterial
                              map={customTexture}
                              normalMap={customNormalMap}
                              roughnessMap={customRoughnessMap}
                              displacementMap={customDisplacementMap}
                              displacementScale={displacementScale}
                              bumpMap={customDisplacementMap}
                              bumpScale={embossScale}
                              aoMap={customAoMap}
                              color={color}
                              metalness={metalness}
                              roughness={roughness}
                              clearcoat={clearcoat}
                              clearcoatRoughness={0.1}
                              wireframe={wireframe}
                            />
                          )}
                          {strokeEnabled && <Outlines thickness={strokeThickness * size * 0.5} color={strokeColor} />}
                        </Text3D>
                      </FontErrorBoundary>
                    </group>
                  ) : (
                    <mesh visible={false}>
                      <boxGeometry args={[10, 10, 10]} />
                      <meshBasicMaterial />
                    </mesh>
                  )}
                </Center>
              </ResponsiveScale>
            </Bounds>
          </Suspense>
          <ambientLight intensity={0.5} />
          <directionalLight position={lightPosition} intensity={envIntensity} />
          <OrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.05}
            autoRotate={autoRotate}
            autoRotateSpeed={2}
            rotateSpeed={0.5}
          />
          <VisualEffects
            enabled={effectsEnabled}
            bloom={bloom}
            godRays={godRays}
            chromaticAberration={chromaticAberration}
            vignette={vignette}
            contactShadows={contactShadows}
            stars={stars}
            sparkles={sparkles}
            lightPosition={lightPosition}
            lightAngle={lightAngle}
            lightTilt={lightTilt}
          />
          <RecordButton />
        </Canvas>
      </main>
    </div>
  )
}
