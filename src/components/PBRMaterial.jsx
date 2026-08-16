import { useFrame } from '@react-three/fiber'

export default function PBRMaterial({ texture, metalness, roughness, clearcoat, wireframe }) {
  useFrame((state, delta) => {
    if (texture && texture.wrapS !== 1001) {
      texture.offset.x -= delta * 0.2
    }
  })
  return (
    <meshPhysicalMaterial
      metalness={metalness}
      roughness={roughness}
      clearcoat={clearcoat}
      clearcoatRoughness={0.1}
      map={texture}
      wireframe={wireframe}
    />
  )
}
