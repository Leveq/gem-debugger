'use client'

import { Suspense, useState, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, Grid, Stats } from '@react-three/drei'
import { useControls, Leva, button } from 'leva'
import Gem from './Gem'

export default function GemViewer() {
  // Proper mobile detection with useEffect (avoids SSR issues)
  const [isMobile, setIsMobile] = useState(false)
  
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768 || 'ontouchstart' in window
      setIsMobile(mobile)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Geometry controls
  const geometryParams = useControls('Geometry', {
    tableRadius: { value: 0.12, min: 0.01, max: 0.80, step: 0.01 },
    crownHeight: { value: 0.05, min: 0.00, max: 0.50, step: 0.01 },
    girdleRadius: { value: 0.27, min: 0.10, max: 1.50, step: 0.01 },
    pavilionDepth: { value: 0.33, min: 0.01, max: 1.20, step: 0.01 },
    segments: { value: 20, min: 8, max: 64, step: 4 },
    crownAngle: { value: 45, min: 10, max: 45, step: 0.5, label: 'Crown Angle (°)' },
    pavilionAngle: { value: 34.5, min: 20, max: 50, step: 0.5, label: 'Pavilion Angle (°)' },
    pavilionBulge: { value: 0.45, min: 0, max: 1, step: 0.05, label: 'Pavilion Bulge' }
  })

  // Material controls
  const materialParams = useControls('Material', {
    ior: { value: 1.93, min: 1.0, max: 3.0, step: 0.01, label: 'IOR' },
    color: { value: '#ffffff', label: 'Color' },
    aberrationStrength: { value: 0.01, min: 0, max: 0.1, step: 0.005, label: 'Chromatic Aberration' },
    bounces: { value: 5, min: 1, max: 6, step: 1, label: 'Light Bounces' },
    fresnel: { value: 0, min: 0, max: 2, step: 0.1, label: 'Fresnel' },
    envIntensity: { value: 5.0, min: 0, max: 10, step: 0.1, label: 'Environment Intensity' }
  })

  // Debug controls
  const debugParams = useControls('Debug', {
    showStats: { value: false, label: 'Show Stats' },
    showGrid: { value: true, label: 'Show Grid' },
    flatShading: { value: true, label: 'Flat Shading (Show Facets)' },
    '📋 Copy Values': button(() => {
      const codeString = `// Gem Values
tableRadius: ${geometryParams.tableRadius},
crownHeight: ${geometryParams.crownHeight},
girdleRadius: ${geometryParams.girdleRadius},
pavilionDepth: ${geometryParams.pavilionDepth},
crownAngle: ${geometryParams.crownAngle},
pavilionAngle: ${geometryParams.pavilionAngle},
pavilionBulge: ${geometryParams.pavilionBulge},
ior: ${materialParams.ior},
color: '${materialParams.color}',
aberrationStrength: ${materialParams.aberrationStrength},
bounces: ${materialParams.bounces},
fresnel: ${materialParams.fresnel},
envIntensity: ${materialParams.envIntensity}`
      
      console.log('📋 Current Gem Values:\n' + codeString)
      navigator.clipboard.writeText(codeString)
      alert('✅ Values copied to clipboard!')
    })
  })

  // Animation controls
  const animationParams = useControls('Animation', {
    autoRotate: { value: true, label: 'Auto Rotate' },
    rotationSpeed: { value: 0.5, min: 0, max: 2, step: 0.1, label: 'Rotation Speed' },
    wobble: { value: true, label: 'Wobble' },
    wobbleSpeed: { value: 1.5, min: 0.1, max: 5, step: 0.1, label: 'Wobble Speed' },
    wobbleAmount: { value: 0.15, min: 0, max: 0.5, step: 0.01, label: 'Wobble Amount' }
  })

  // Fixed lighting values
  const lighting = {
    ambient: 3.0,
    key: 9.3,
    fill: 4.0,
    accent: 3.5
  }

  return (
    <div className="w-full h-full">
      {/* Hide Leva completely on mobile - touch doesn't work */}
      <Leva hidden={isMobile} titleBar={{ title: 'Gem Controls' }} />
      <Canvas
        camera={{ position: [0, 1.5, 2.5], fov: 40 }}
        frameloop="always"
        gl={{
          antialias: true,
          toneMapping: 4,
          toneMappingExposure: 1.2
        }}
        style={{ background: '#ffffff', touchAction: 'none' }}
      >
        <Suspense fallback={null}>
          <Environment preset="sunset" background={false} environmentIntensity={materialParams.envIntensity} />
          
          {/* Fixed lighting setup */}
          <ambientLight intensity={lighting.ambient} />
          <directionalLight position={[5, 5, 5]} intensity={lighting.key} />
          <pointLight position={[-4, 3, 3]} intensity={lighting.fill} color="#ffffff" />
          <pointLight position={[3, 0, 3]} intensity={lighting.accent} color="#00ffff" />
          <pointLight position={[-3, 0, 3]} intensity={lighting.accent} color="#ff00ff" />
          
          <Gem
            geometryParams={geometryParams}
            ior={materialParams.ior}
            color={materialParams.color}
            aberrationStrength={materialParams.aberrationStrength}
            bounces={materialParams.bounces}
            fresnel={materialParams.fresnel}
            autoRotate={animationParams.autoRotate}
            rotationSpeed={animationParams.rotationSpeed}
            wobble={animationParams.wobble}
            wobbleSpeed={animationParams.wobbleSpeed}
            wobbleAmount={animationParams.wobbleAmount}
            flatShading={debugParams.flatShading}
          />

          {debugParams.showGrid && (
            <Grid 
              args={[10, 10]} 
              cellSize={0.5} 
              cellThickness={0.5}
              cellColor="#444444"
              sectionSize={2}
              sectionThickness={1}
              sectionColor="#666666"
              fadeDistance={20}
              fadeStrength={1}
              infiniteGrid
              position={[0, -1, 0]}
            />
          )}
          
          {debugParams.showStats && <Stats />}

          <OrbitControls
            enableDamping
            dampingFactor={0.05}
            enableZoom
            enablePan={false}
            enableRotate={false}
            minDistance={2}
            maxDistance={8}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
