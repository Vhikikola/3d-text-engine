import { useMatcapTexture } from '@react-three/drei'

export default function MatcapMaterial({ matcapIndex, color, wireframe }) {
  const [matcap] = useMatcapTexture(matcapIndex, 1024)
  return <meshMatcapMaterial matcap={matcap} color={color} wireframe={wireframe} />
}
