import { useThree } from '@react-three/fiber'

export default function ResponsiveScale({ children }) {
  const { viewport } = useThree()
  return <group scale={viewport.width < 6 ? 0.75 : 1}>{children}</group>
}
