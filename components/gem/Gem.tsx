'use client'
import { useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshRefractionMaterial, useEnvironment } from '@react-three/drei'
import type { Mesh } from 'three'
import { useBrilliantCut } from './useBrilliantCut'
import type { GemGeometryParams } from './types'

interface GemProps {
  geometryParams: GemGeometryParams
  ior: number
  color: string
  aberrationStrength: number
  bounces: number
  fresnel: number
  autoRotate: boolean
  rotationSpeed: number
  wobble: boolean
  wobbleSpeed: number
  wobbleAmount: number
  flatShading: boolean
}

export default function Gem({
  geometryParams,
  ior,
  color,
  aberrationStrength,
  bounces,
  fresnel,
  autoRotate,
  rotationSpeed,
  wobble,
  wobbleSpeed,
  wobbleAmount,
  flatShading
}: GemProps) {
  const gemRef = useRef<Mesh>(null)
  const geometry = useBrilliantCut(geometryParams, flatShading)
  
  // Load environment map directly - this ensures it's ready before render
  const envMap = useEnvironment({ preset: 'sunset' })
  
  const [isDragging, setIsDragging] = useState(false)
  const [rotation, setRotation] = useState({ x: 0, y: 0 })
  const [previousPointer, setPreviousPointer] = useState({ x: 0, y: 0 })
  const [hasManualRotation, setHasManualRotation] = useState(false)
  const activePointerId = useRef<number | null>(null)
  
  // Base tilt angle (crown tilted towards camera - negative X tilts top forward)
  const baseTiltX = -0.3

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      // Only handle the pointer we're tracking
      if (!isDragging || activePointerId.current !== e.pointerId) return
      
      const deltaX = e.clientX - previousPointer.x
      const deltaY = e.clientY - previousPointer.y
      
      setRotation(prev => ({
        x: prev.x + deltaY * 0.01,
        y: prev.y + deltaX * 0.01
      }))
      
      setPreviousPointer({ x: e.clientX, y: e.clientY })
      setHasManualRotation(true)
    }

    const handlePointerUp = (e: PointerEvent) => {
      // Only handle the pointer we're tracking
      if (activePointerId.current !== e.pointerId) return
      activePointerId.current = null
      setIsDragging(false)
    }

    const handlePointerCancel = (e: PointerEvent) => {
      if (activePointerId.current !== e.pointerId) return
      activePointerId.current = null
      setIsDragging(false)
    }

    if (isDragging) {
      window.addEventListener('pointermove', handlePointerMove)
      window.addEventListener('pointerup', handlePointerUp)
      window.addEventListener('pointercancel', handlePointerCancel)
    }

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerCancel)
    }
  }, [isDragging, previousPointer])

  useFrame((state, delta) => {
    if (gemRef.current) {
      const time = state.clock.elapsedTime
      
      if (isDragging || hasManualRotation) {
        // Manual rotation when dragging or after user has rotated
        gemRef.current.rotation.x = baseTiltX + rotation.x
        gemRef.current.rotation.y = rotation.y
        gemRef.current.rotation.z = 0
      } else {
        // Auto rotation
        if (autoRotate) {
          gemRef.current.rotation.y += delta * rotationSpeed
        }
        
        // Wobble animation - gentle rocking motion
        if (wobble) {
          const wobbleX = Math.sin(time * wobbleSpeed) * wobbleAmount
          const wobbleZ = Math.cos(time * wobbleSpeed * 0.7) * wobbleAmount * 0.5
          gemRef.current.rotation.x = baseTiltX + wobbleX
          gemRef.current.rotation.z = wobbleZ
        } else {
          gemRef.current.rotation.x = baseTiltX
          gemRef.current.rotation.z = 0
        }
      }
    }
  })

  const handlePointerDown = (e: any) => {
    // Prevent R3F from trying to capture/release pointer
    e.stopPropagation()
    
    // Track this pointer ID
    activePointerId.current = e.pointerId
    setIsDragging(true)
    setPreviousPointer({ x: e.clientX, y: e.clientY })
    
    // Capture current rotation state
    if (gemRef.current) {
      setRotation({
        x: gemRef.current.rotation.x - baseTiltX,
        y: gemRef.current.rotation.y
      })
    }
  }

  return (
    <mesh 
      ref={gemRef} 
      geometry={geometry}
      onPointerDown={handlePointerDown}
      rotation={[baseTiltX, 0, 0]}
    >
      <MeshRefractionMaterial
        envMap={envMap}
        bounces={bounces}
        aberrationStrength={aberrationStrength}
        ior={ior}
        fresnel={fresnel}
        color={color}
        fastChroma={false}
        toneMapped={false}
      />
    </mesh>
  )
}
