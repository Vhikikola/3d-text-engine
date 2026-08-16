import { forwardRef } from 'react'
import { useRef } from 'react'
import { EffectComposer, Bloom, Vignette, ChromaticAberration, GodRays, SMAA } from '@react-three/postprocessing'
import { BlendFunction, Resizer, KernelSize } from 'postprocessing'
import { ContactShadows, Stars, Sparkles } from '@react-three/drei'

const Sun = forwardRef(function Sun({ position, lightAngle, lightTilt }, ref) {
  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.5, 16, 16]} />
      <meshBasicMaterial color="#ffdd66" toneMapped={false} />
    </mesh>
  )
})

export default function VisualEffects({
  bloom = true,
  godRays = false,
  chromaticAberration = true,
  vignette = true,
  contactShadows = true,
  stars = false,
  sparkles = false,
  lightPosition = [0, 0, 0],
  lightAngle = 0,
  lightTilt = 10,
  enabled = true,
}) {
  const sunRef = useRef(null)

  return (
    <>
      {stars && (
        <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
      )}

      {sparkles && <Sparkles count={120} scale={[20, 15, 10]} size={2} speed={0.4} opacity={0.6} color="#ffd700" />}

      {contactShadows && (
        <ContactShadows position={[0, -3.5, 0]} opacity={0.45} scale={20} blur={2.4} far={5} resolution={512} color="#000000" />
      )}

      {godRays && (
        <mesh position={lightPosition}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
      )}

      {enabled && (
        <EffectComposer multisampling={0}>
          {bloom && (
            <Bloom
              intensity={0.9}
              luminanceThreshold={0.55}
              luminanceSmoothing={0.2}
              mipmapBlur
              radius={0.7}
              kernelSize={KernelSize.LARGE}
            />
          )}
          {chromaticAberration && (
            <ChromaticAberration
              blendFunction={BlendFunction.NORMAL}
              offset={[0.0009, 0.0005]}
              radialModulation={false}
              modulationOffset={0.5}
            />
          )}
          {vignette && <Vignette eskil={false} offset={0.22} darkness={0.5} />}
          {godRays && sunRef.current && (
            <GodRays
              sun={sunRef.current}
              blendFunction={BlendFunction.SCREEN}
              samples={40}
              density={0.97}
              decay={0.92}
              weight={0.6}
              exposure={0.5}
              clampMax={1}
              width={Resizer.AUTO_SIZE}
              height={Resizer.AUTO_SIZE}
              kernelSize={KernelSize.SMALL}
              blur
            />
          )}
          <SMAA />
        </EffectComposer>
      )}
    </>
  )
}