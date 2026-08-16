import { FONTS } from '../lib/fonts.js'

export default function Sidebar({ states, setters }) {
  const {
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
    textureScale,
    displacementScale,
    embossScale,
    customDisplacementMap,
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
  } = states
  const {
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
    setTransparentBg,
    setEffectsEnabled,
    setBloom,
    setGodRays,
    setChromaticAberration,
    setVignette,
    setContactShadows,
    setStars,
    setSparkles,
  } = setters

  return (
    <aside className="sidebar">
      <button className="preset-btn" onClick={applyGothicFirePreset}>
        Gothic Fire Preset
      </button>

      <div className="app-header">
        <h2>React 3D Engine</h2>
        <p className="subtitle">Powered by R3F &amp; Drei</p>
      </div>

      <div className="control-group">
        <div className="slider-header">Text Input</div>
        <textarea
          spellCheck="false"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <div className="slider-header" style={{ marginTop: 8 }}>
          Font Style
        </div>
        <div className="font-library">
          {FONTS.map((f) => (
            <button
              key={f.name}
              className={`font-btn ${fontData === f.path ? 'active' : ''}`}
              onClick={() => setFontData(f.path)}
            >
              {f.name}
            </button>
          ))}
        </div>

        <div className="file-upload-wrapper" title="Upload a pre-converted Typeface JSON font.">
          <span>+ Upload Custom (.json)</span>
          <input type="file" accept=".json" onChange={handleJsonFontUpload} />
        </div>
        <div
          className="file-upload-wrapper"
          title="Upload a standard .ttf font file. This will be converted automatically."
        >
          <span>+ Upload Custom (.ttf)</span>
          <input type="file" accept=".ttf" onChange={handleTtfUpload} />
        </div>

        <div className="slider-header" style={{ marginTop: 8 }}>
          <span>Text Size</span> <span>{size}</span>
        </div>
        <input
          type="range"
          min="2"
          max="30"
          step="0.5"
          value={size}
          onChange={(e) => setSize(parseFloat(e.target.value))}
        />

        <div className="slider-header" style={{ marginTop: 8 }}>
          <span>Letter Spacing</span> <span>{letterSpacing}</span>
        </div>
        <input
          type="range"
          min="-0.5"
          max="2"
          step="0.05"
          value={letterSpacing}
          onChange={(e) => setLetterSpacing(parseFloat(e.target.value))}
        />

        <div className="slider-header" style={{ marginTop: 8 }}>
          <span>Line Height</span> <span>{lineHeight}</span>
        </div>
        <input
          type="range"
          min="0.5"
          max="3"
          step="0.1"
          value={lineHeight}
          onChange={(e) => setLineHeight(parseFloat(e.target.value))}
        />
      </div>

      <div className="control-group">
        <div className="slider-header">
          <span>Extrusion Depth</span> <span>{depth}</span>
        </div>
        <input
          type="range"
          min="0.5"
          max="15"
          step="0.5"
          value={depth}
          onChange={(e) => setDepth(parseFloat(e.target.value))}
        />

        <div className="slider-header">
          <span>Bevel Rounding</span> <span>{bevelSize}</span>
        </div>
        <input
          type="range"
          min="0"
          max="0.5"
          step="0.01"
          value={bevelSize}
          onChange={(e) => setBevelSize(parseFloat(e.target.value))}
        />
      </div>

      <div className="control-group">
        <div className="slider-header">PBR Material</div>
        <select value={materialType} onChange={(e) => setMaterialType(e.target.value)} style={{ marginBottom: 8 }}>
          <option value="physical">Solid / Metallic</option>
          <option value="glass">Frosted Glass</option>
        </select>

        <div className="slider-header" style={{ fontSize: '10px', marginBottom: '4px' }}>
          Base Color
        </div>
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />

        <div className="slider-header" style={{ marginTop: 12 }}>
          Surface Texture
        </div>
        <select
          value={textureStyle}
          onChange={(e) => {
            const val = e.target.value
            setTextureStyle(val)
            if (val !== 'none') {
              setColor('#ffffff')
              setMetalness(0)
              setRoughness(1)
              setClearcoat(0)
            }
          }}
          style={{ marginBottom: 8 }}
        >
          <option value="none">None (Solid Color)</option>
          <option value="ancient wall">Ancient Wall</option>
          <option value="architectural">Architectural</option>
          <option value="cracked stone">Cracked Stone</option>
          <option value="crushed stone">Crushed Stone</option>
          <option value="metal">Metal</option>
          <option value="Natural rock">Natural Rock</option>
          <option value="smooth slate">Smooth Slate</option>
          <option value="velvet">Velvet</option>
          <option value="weathered plaster">Weathered Plaster</option>
          <option value="wood">Wood</option>
        </select>

        {textureStyle !== 'none' && (
          <div style={{ padding: '10px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', marginBottom: '8px' }}>
            <div className="slider-header">
              <span>Texture Tiling / Scale</span> <span>{textureScale}x</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="10"
              step="0.1"
              value={textureScale}
              onChange={(e) => setTextureScale(parseFloat(e.target.value))}
            />
            <p style={{ fontSize: '10px', color: '#888', marginTop: '4px', marginBottom: 0 }}>
              Lower values stretch the texture, higher values repeat it.
            </p>

            <div className="slider-header" style={{ marginTop: 12, color: customDisplacementMap ? '#aaa' : '#666' }}>
              <span>Displacement (3D Depth)</span> <span>{displacementScale}</span>
            </div>
            <input
              type="range"
              min="0"
              max="2"
              step="0.05"
              value={displacementScale}
              onChange={(e) => setDisplacementScale(parseFloat(e.target.value))}
              disabled={!customDisplacementMap}
            />

            <div className="slider-header" style={{ marginTop: 12, color: customDisplacementMap ? '#aaa' : '#666' }}>
              <span>Emboss (Lighting Effect)</span> <span>{embossScale}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={embossScale}
              onChange={(e) => setEmbossScale(parseFloat(e.target.value))}
              disabled={!customDisplacementMap}
            />
            {!customDisplacementMap && (
              <p style={{ fontSize: '10px', color: '#888', marginTop: '4px', marginBottom: 0 }}>
                Note: Displacement and Emboss effects are disabled as this texture lacks the required data.
              </p>
            )}
          </div>
        )}

        <div className="slider-header">
          <span>Metalness</span> <span>{metalness}</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={metalness}
          onChange={(e) => setMetalness(parseFloat(e.target.value))}
        />

        <div className="slider-header">
          <span>Roughness</span> <span>{roughness}</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={roughness}
          onChange={(e) => setRoughness(parseFloat(e.target.value))}
        />

        <div className="slider-header">
          <span>Clearcoat</span> <span>{clearcoat}</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={clearcoat}
          onChange={(e) => setClearcoat(parseFloat(e.target.value))}
        />

        {materialType === 'glass' && (
          <>
            <div className="slider-header" style={{ marginTop: 8 }}>
              <span>Transmission (Glass)</span> <span>{transmission}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={transmission}
              onChange={(e) => setTransmission(parseFloat(e.target.value))}
            />

            <div className="slider-header" style={{ marginTop: 8 }}>
              <span>IOR (Refraction)</span> <span>{ior}</span>
            </div>
            <input
              type="range"
              min="1"
              max="2.33"
              step="0.05"
              value={ior}
              onChange={(e) => setIor(parseFloat(e.target.value))}
            />

            <div className="slider-header" style={{ marginTop: 8 }}>
              <span>Thickness</span> <span>{thickness}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="5"
              step="0.1"
              value={thickness}
              onChange={(e) => setThickness(parseFloat(e.target.value))}
            />
          </>
        )}

        <label className="toggle" style={{ marginTop: 8 }}>
          <input type="checkbox" checked={wireframe} onChange={(e) => setWireframe(e.target.checked)} />
          Wireframe Mode
        </label>
      </div>

      <div className="control-group">
        <label className="toggle">
          <input type="checkbox" checked={useGradient} onChange={(e) => setUseGradient(e.target.checked)} />
          Enable Gradient Fill
        </label>
        {useGradient && (
          <>
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ flex: 1 }}>
                <div className="slider-header" style={{ marginBottom: 8 }}>
                  Start
                </div>
                <input type="color" value={gradientStart} onChange={(e) => setGradientStart(e.target.value)} />
              </div>
              <div style={{ flex: 1 }}>
                <div className="slider-header" style={{ marginBottom: 8 }}>
                  End
                </div>
                <input type="color" value={gradientEnd} onChange={(e) => setGradientEnd(e.target.value)} />
              </div>
            </div>
            <div className="slider-header">Type</div>
            <select value={gradientType} onChange={(e) => setGradientType(e.target.value)}>
              <option value="linear">Linear</option>
              <option value="radial">Radial</option>
              <option value="reflection">Reflection</option>
              <option value="spiral">Spiral (Conic)</option>
            </select>
            <div className="slider-header">
              <span>Scale</span> <span>{gradientScale}%</span>
            </div>
            <input
              type="range"
              min="1"
              max="1000"
              step="1"
              value={gradientScale}
              onChange={(e) => setGradientScale(parseFloat(e.target.value))}
            />
            <div className="slider-header">
              <span>Angle</span> <span>{gradientAngle}°</span>
            </div>
            <input
              type="range"
              min="0"
              max="360"
              step="1"
              value={gradientAngle}
              onChange={(e) => setGradientAngle(parseFloat(e.target.value))}
            />
          </>
        )}
      </div>

      <div className="control-group">
        <label className="toggle">
          <input type="checkbox" checked={strokeEnabled} onChange={(e) => setStrokeEnabled(e.target.checked)} />
          Enable Shader Outline
        </label>
        {strokeEnabled && (
          <>
            <input
              type="color"
              value={strokeColor}
              onChange={(e) => setStrokeColor(e.target.value)}
              style={{ marginTop: 4 }}
            />
            <div className="slider-header">
              <span>Thickness</span> <span>{strokeThickness}</span>
            </div>
            <input
              type="range"
              min="0.01"
              max="0.15"
              step="0.01"
              value={strokeThickness}
              onChange={(e) => setStrokeThickness(parseFloat(e.target.value))}
            />
          </>
        )}
      </div>

      <div className="control-group">
        <label className="toggle">
          <input type="checkbox" checked={useLayeredStroke} onChange={(e) => setUseLayeredStroke(e.target.checked)} />
          Enable Layered Stroke (Geometric)
        </label>
        {useLayeredStroke && (
          <div style={{ paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="slider-header">Stroke Color</div>
            <input type="color" value={layeredStrokeColor} onChange={(e) => setLayeredStrokeColor(e.target.value)} />
            <div className="slider-header">
              <span>Thickness (Added to Bevel)</span> <span>{layeredStrokeThickness.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.01"
              max="0.5"
              step="0.01"
              value={layeredStrokeThickness}
              onChange={(e) => setLayeredStrokeThickness(parseFloat(e.target.value))}
            />
            <div className="slider-header">
              <span>Offset Z (Depth)</span> <span>{layeredStrokeOffsetZ.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={layeredStrokeOffsetZ}
              onChange={(e) => setLayeredStrokeOffsetZ(parseFloat(e.target.value))}
            />
            <div className="slider-header">
              <span>Offset X (Comic Style)</span> <span>{layeredStrokeOffsetX.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="-1"
              max="1"
              step="0.05"
              value={layeredStrokeOffsetX}
              onChange={(e) => setLayeredStrokeOffsetX(parseFloat(e.target.value))}
            />
            <div className="slider-header">
              <span>Offset Y (Comic Style)</span> <span>{layeredStrokeOffsetY.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="-1"
              max="1"
              step="0.05"
              value={layeredStrokeOffsetY}
              onChange={(e) => setLayeredStrokeOffsetY(parseFloat(e.target.value))}
            />
          </div>
        )}
      </div>

      <div className="control-group">
        <div className="slider-header">Scene Lighting</div>
        <div className="slider-header">
          <span>Overall Intensity</span> <span>{envIntensity.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min="0"
          max="5"
          step="0.1"
          value={envIntensity}
          onChange={(e) => setEnvIntensity(parseFloat(e.target.value))}
        />
        <div className="slider-header" style={{ marginTop: '12px' }}>
          <span>Light Angle (Rotation)</span> <span>{Math.round((lightAngle * 180) / Math.PI)}°</span>
        </div>
        <input
          type="range"
          min="0"
          max={Math.PI * 2}
          step={0.1}
          value={lightAngle}
          onChange={(e) => setLightAngle(parseFloat(e.target.value))}
        />
        <div className="slider-header" style={{ marginTop: '12px' }}>
          <span>Light Height (Tilt)</span> <span>{lightTilt.toFixed(1)}</span>
        </div>
        <input
          type="range"
          min="1"
          max="20"
          step="0.5"
          value={lightTilt}
          onChange={(e) => setLightTilt(parseFloat(e.target.value))}
        />
        <div
          className="slider-header"
          style={{ fontSize: '10px', color: '#888', marginTop: '12px', marginBottom: 0 }}
        >
          Background &amp; Reflections (HDRI)
        </div>
        <select value={envPreset} onChange={(e) => setEnvPreset(e.target.value)} style={{ marginBottom: 8 }}>
          <option value="studio">Studio</option>
          <option value="city">City</option>
          <option value="forest">Forest</option>
          <option value="sunset">Sunset</option>
          <option value="dawn">Dawn</option>
          <option value="night">Night</option>
          <option value="warehouse">Warehouse</option>
          <option value="apartment">Apartment</option>
          <option value="park">Park</option>
          <option value="lobby">Lobby</option>
          <option value="favorite">My Favorite Env Map (Local)</option>
          <option value="custom">Custom (.exr) Upload...</option>
        </select>
        {envPreset === 'custom' && (
          <div className="file-upload-wrapper" style={{ marginBottom: 8 }}>
            <span>+ Upload Custom (.exr)</span>
            <input type="file" accept=".exr" onChange={handleEnvUpload} />
          </div>
        )}
      </div>

      <div className="control-group">
        <div className="slider-header">Visual Effects</div>
        <label className="toggle">
          <input
            type="checkbox"
            checked={effectsEnabled}
            onChange={(e) => setEffectsEnabled(e.target.checked)}
          />
          Enable Post-Processing
        </label>
        {effectsEnabled && (
          <>
            <label className="toggle" style={{ marginTop: 4 }}>
              <input type="checkbox" checked={bloom} onChange={(e) => setBloom(e.target.checked)} />
              Bloom (Glow)
            </label>
            <label className="toggle" style={{ marginTop: 4 }}>
              <input type="checkbox" checked={godRays} onChange={(e) => setGodRays(e.target.checked)} />
              God Rays
            </label>
            <label className="toggle" style={{ marginTop: 4 }}>
              <input
                type="checkbox"
                checked={chromaticAberration}
                onChange={(e) => setChromaticAberration(e.target.checked)}
              />
              Chromatic Aberration
            </label>
            <label className="toggle" style={{ marginTop: 4 }}>
              <input type="checkbox" checked={vignette} onChange={(e) => setVignette(e.target.checked)} />
              Vignette
            </label>
          </>
        )}
        <div className="slider-header" style={{ marginTop: 12 }}>
          Scene Decor
        </div>
        <label className="toggle" style={{ marginTop: 4 }}>
          <input type="checkbox" checked={contactShadows} onChange={(e) => setContactShadows(e.target.checked)} />
          Contact Shadows
        </label>
        <label className="toggle" style={{ marginTop: 4 }}>
          <input type="checkbox" checked={stars} onChange={(e) => setStars(e.target.checked)} />
          Stars Background
        </label>
        <label className="toggle" style={{ marginTop: 4 }}>
          <input type="checkbox" checked={sparkles} onChange={(e) => setSparkles(e.target.checked)} />
          Sparkles
        </label>
      </div>

      <div className="control-group">
        <label className="toggle">
          <input type="checkbox" checked={autoRotate} onChange={(e) => setAutoRotate(e.target.checked)} />
          Auto-Rotate Camera
        </label>
        <label className="toggle" style={{ marginTop: 8 }}>
          <input type="checkbox" checked={transparentBg} onChange={(e) => setTransparentBg(e.target.checked)} />
          Transparent Background (Export)
        </label>
        <div className="slider-header" style={{ marginTop: 8 }}>
          Background Color
        </div>
        <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
      </div>

      <div className="control-group">
        <div className="slider-header">Export Image</div>
        <div className="export-options">
          <button className="export-btn" onClick={() => handleHighResExport(1)} disabled={isExporting || !hasVisibleText}>
            1K
          </button>
          <button className="export-btn" onClick={() => handleHighResExport(2)} disabled={isExporting || !hasVisibleText}>
            2K
          </button>
          <button className="export-btn" onClick={() => handleHighResExport(4)} disabled={isExporting || !hasVisibleText}>
            4K
          </button>
        </div>
        {isExporting && <div className="export-status">Processing...</div>}
      </div>

      <button
        className="primary-btn"
        style={{ background: '#3b82f6', color: '#fff' }}
        onClick={handleGLTFExport}
        disabled={isExporting || !hasVisibleText}
      >
        Export 3D Model (GLTF)
      </button>
      <button
        className="primary-btn"
        style={{ marginTop: -10, background: '#f39c12', color: '#000' }}
        onClick={handleBatchExport}
        disabled={isExporting || !hasVisibleText}
      >
        Batch Export Themes
      </button>
    </aside>
  )
}
