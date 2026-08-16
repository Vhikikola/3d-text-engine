# react-3d-text

A 3D text generator and AI-assisted 3D model builder.

**Recovered project** — the original source was lost; this codebase was reconstructed
from the compiled/minified bundles served by the Netlify deployment
(`3dtextgen.netlify.app`). Functionally equivalent to the deployed app, but comments
and original file names were lost in the build process.

## Features

Two tools in one app (tab switcher in the top bar):

1. **3D Text Engine** (React Three Fiber + Drei)
   - Extruded 3D text with multiple fonts (CDN-loaded Typeface JSON, plus custom
     `.json` / `.ttf` uploads)
   - PBR materials: solid / metallic, frosted glass, matcap
   - 10 built-in surface textures (wood, metal, stone, velvet, ...) with tiling,
     displacement, and emboss controls
   - Gradient fills (linear / radial / reflection / conic-spiral)
   - Shader outlines and geometric layered strokes
   - HDRI environment presets + custom `.exr` upload
   - Export: 1K/2K/4K images, GLTF model, WebM auto-rotate recording, batch theme renders

2. **AI 3D Generator** (vanilla Three.js + Gemini)
   - Describe an object (optionally with a reference image)
   - Gemini generates Three.js code to build the mesh
   - Iteratively refines the model by comparing screenshots against the reference

## Getting started

```bash
npm install
npm run dev       # start dev server (http://localhost:5173)
npm run build     # production build to dist/
npm run preview   # serve the production build
```

## Project structure

```
src/
  main.jsx                    # entry point
  App.jsx                     # tab switcher + splash screen
  index.css
  components/
    TextEngine.jsx            # 3D Text Engine (Canvas scene + state)
    Sidebar.jsx               # control panel
    MatcapMaterial.jsx        # matcap material wrapper
    PBRMaterial.jsx           # animated-gradient material wrapper
    LoadingIndicator.jsx      # R3F loading progress (Html overlay)
    FontErrorBoundary.jsx     # error boundary for font loading
    SplashScreen.jsx          # app boot splash
    ResponsiveScale.jsx       # scales text down on small viewports
    RecordButton.jsx          # WebM screen recording of the canvas
    AIGenerator.jsx           # vanilla Three.js + Gemini generator
  lib/
    textures.js               # built-in texture map -> public/assets paths
    fonts.js                  # bundled font list (CDN)
    exportImage.js            # high-res PNG export helper
public/
  assets/                     # surface textures
  favorite.exr                # user's local HDRI environment map
```

## Configuration

The Gemini API key used by the AI Generator is currently hardcoded in
`src/components/AIGenerator.jsx`. It was already exposed in the deployed client-side
bundle, so it should be **rotated** in Google Cloud and moved to a backend proxy or
server-side key before relying on it for production use.

## Stack

- React 19
- Three.js 0.160
- @react-three/fiber + @react-three/drei
- Vite 6
