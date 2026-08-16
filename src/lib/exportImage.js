import * as THREE from 'three'

export function exportHighResImage(gl, scene, camera, resolution = 1) {
  return new Promise((resolve, reject) => {
    const size = new THREE.Vector2()
    gl.getSize(size)
    const width = 1024 * resolution
    const height = Math.round((width / size.x) * size.y)
    gl.setSize(width, height, false)
    gl.render(scene, camera)
    gl.domElement.toBlob(
      (blob) => {
        gl.setSize(size.x, size.y, false)
        if (!blob) {
          reject(
            new Error(
              'Failed to export image. The requested resolution is likely too high for your browser to handle.'
            )
          )
          return
        }
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `3D-Text-${resolution}k.png`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        resolve()
      },
      'image/png',
      1
    )
  })
}
