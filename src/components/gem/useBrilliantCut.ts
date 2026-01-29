import { useMemo } from 'react'
import * as THREE from 'three'
import type { GemGeometryParams } from './types'

/**
 * Standard Round Brilliant Cut - 57 facets
 * 
 * CROWN (33 facets):
 * - 1 Table (octagon, rendered as 8 triangles)
 * - 8 Star facets (triangles pointing OUT from table corners)
 * - 8 Bezel/Kite facets (kites pointing IN toward table, between star facets)
 * - 16 Upper girdle facets (triangles at the edge)
 * 
 * PAVILION (24 facets):
 * - 8 Pavilion main facets (kites)
 * - 16 Lower girdle facets (triangles)
 * 
 * Key insight for crown topology:
 * - tableCorners[i] at 0°, 45°, 90°... 
 * - starPoints[i] at 22.5°, 67.5°... (BETWEEN table corners)
 * - bezelPoints[i] at 0°, 45°, 90°... (ALIGNED with table corners)
 * 
 * Crown pattern when viewed from above:
 * - Star facet: triangle from tableCorner[i], tableCorner[i+1], down to starPoint[i]
 * - Bezel kite: 4 corners are tableCorner[i], starPoint[i-1], bezelPoint[i], starPoint[i]
 */

export function createBrilliantCutGeometry(params: GemGeometryParams): THREE.BufferGeometry {
  const vertices: number[] = []
  const indices: number[] = []

  const { 
    tableRadius, 
    crownHeight, 
    girdleRadius, 
    pavilionDepth, 
    crownAngle = 26.5,
    pavilionAngle = 35.5,
    pavilionBulge = 0.3
  } = params

  const crownAngleRad = crownAngle * (Math.PI / 180)
  const pavilionAngleRad = pavilionAngle * (Math.PI / 180)
  
  const getPavilionRadiusAtDepth = (depthRatio: number) => {
    const depth = depthRatio * pavilionDepth
    const baseRadiusReduction = depth * Math.tan(pavilionAngleRad)
    const baseRadius = girdleRadius - baseRadiusReduction
    const bulgeAmount = Math.sin(Math.PI * depthRatio * 1.2) * pavilionBulge * girdleRadius * (1 - depthRatio)
    return Math.max(0, baseRadius + bulgeAmount)
  }

  let vertexIndex = 0
  const addVertex = (x: number, y: number, z: number) => {
    vertices.push(x, y, z)
    return vertexIndex++
  }

  const addFace = (a: number, b: number, c: number) => {
    indices.push(a, b, c)
  }

  const ringPos = (radius: number, height: number, index: number, total: number, offset: number = 0) => {
    const angle = ((index + offset) / total) * Math.PI * 2
    return {
      x: Math.cos(angle) * radius,
      y: height,
      z: Math.sin(angle) * radius
    }
  }

  // Heights
  const tableHeight = crownHeight
  const starHeight = crownHeight * 0.55
  const bezelHeight = crownHeight * 0.25
  const upperGirdleHeight = crownHeight * 0.08
  const girdleHeight = 0

  const getCrownRadiusAtHeight = (height: number) => {
    return Math.max(tableRadius, girdleRadius - height * Math.tan(crownAngleRad))
  }
  
  const starRadius = getCrownRadiusAtHeight(starHeight)
  const bezelRadius = getCrownRadiusAtHeight(bezelHeight)
  const upperGirdleRadius = getCrownRadiusAtHeight(upperGirdleHeight)

  // Pavilion
  const lowerGirdleDepth = pavilionDepth * 0.22
  const pavilionMainDepth = pavilionDepth * 0.70

  const lowerGirdleRadius = getPavilionRadiusAtDepth(0.22)
  const pavilionMainRadius = getPavilionRadiusAtDepth(0.70)

  // ============================================
  // CREATE VERTICES
  // ============================================

  // Table center
  const tableCenter = addVertex(0, tableHeight, 0)

  // Table corners (8) - at 0°, 45°, 90°...
  const tableCorners: number[] = []
  for (let i = 0; i < 8; i++) {
    const pos = ringPos(tableRadius, tableHeight, i, 8, 0)
    tableCorners.push(addVertex(pos.x, pos.y, pos.z))
  }

  // Star points (8) - at 22.5°, 67.5°... (between table corners)
  const starPoints: number[] = []
  for (let i = 0; i < 8; i++) {
    const pos = ringPos(starRadius, starHeight, i, 8, 0.5)
    starPoints.push(addVertex(pos.x, pos.y, pos.z))
  }

  // Bezel points (8) - at 0°, 45°, 90°... (aligned with table corners)
  const bezelPoints: number[] = []
  for (let i = 0; i < 8; i++) {
    const pos = ringPos(bezelRadius, bezelHeight, i, 8, 0)
    bezelPoints.push(addVertex(pos.x, pos.y, pos.z))
  }

  // Upper girdle points (16) - at 0°, 22.5°, 45°...
  const upperGirdlePoints: number[] = []
  for (let i = 0; i < 16; i++) {
    const pos = ringPos(upperGirdleRadius, upperGirdleHeight, i, 16, 0)
    upperGirdlePoints.push(addVertex(pos.x, pos.y, pos.z))
  }

  // Girdle points (16)
  const girdlePoints: number[] = []
  for (let i = 0; i < 16; i++) {
    const pos = ringPos(girdleRadius, girdleHeight, i, 16, 0)
    girdlePoints.push(addVertex(pos.x, pos.y, pos.z))
  }

  // Lower girdle points (16) - offset by 0.5
  const lowerGirdlePoints: number[] = []
  for (let i = 0; i < 16; i++) {
    const pos = ringPos(lowerGirdleRadius, -lowerGirdleDepth, i, 16, 0.5)
    lowerGirdlePoints.push(addVertex(pos.x, pos.y, pos.z))
  }

  // Pavilion main points (8) - at 22.5°, 67.5°...
  const pavilionMainPoints: number[] = []
  for (let i = 0; i < 8; i++) {
    const pos = ringPos(pavilionMainRadius, -pavilionMainDepth, i, 8, 0.5)
    pavilionMainPoints.push(addVertex(pos.x, pos.y, pos.z))
  }

  // Culet
  const culet = addVertex(0, -pavilionDepth, 0)

  // ============================================
  // BUILD CROWN FACETS
  // Crown facets face UPWARD/OUTWARD
  // ============================================

  // --- TABLE (8 triangles from center) ---
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8
    addFace(tableCenter, tableCorners[next], tableCorners[i])
  }

  // --- STAR FACETS (8 triangles) ---
  // Star points sit between table corners, triangles point outward from table
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8
    addFace(tableCorners[next], starPoints[i], tableCorners[i])
  }

  // --- BEZEL KITE FACETS (8 kites = 16 triangles) ---
  // Each kite connects a tableCorner to adjacent starPoints and down to bezelPoint
  for (let i = 0; i < 8; i++) {
    const prev = (i + 7) % 8
    // Left half: tableCorner -> bezelPoint -> starPoint[prev]
    addFace(tableCorners[i], bezelPoints[i], starPoints[prev])
    // Right half: tableCorner -> starPoint[i] -> bezelPoint  
    addFace(tableCorners[i], starPoints[i], bezelPoints[i])
  }
  
  // --- LOWER BEZEL TRIANGLES (8 triangles between bezel kites) ---
  // V-shaped gaps below each star point
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8
    addFace(starPoints[i], bezelPoints[next], bezelPoints[i])
  }

  // --- UPPER GIRDLE FACETS (32 triangles) ---
  for (let i = 0; i < 8; i++) {
    const ug_bezel = i * 2           
    const ug_star = i * 2 + 1        
    const ug_next = (i * 2 + 2) % 16 
    const next = (i + 1) % 8
    
    // From bezel down to upper girdle
    addFace(bezelPoints[i], upperGirdlePoints[ug_star], upperGirdlePoints[ug_bezel])
    // Connect bezel to star through upper girdle
    addFace(bezelPoints[i], starPoints[i], upperGirdlePoints[ug_star])
    // From star down to upper girdle
    addFace(starPoints[i], upperGirdlePoints[ug_next], upperGirdlePoints[ug_star])
    // Fill gap: star to next bezel through upper girdle point
    addFace(starPoints[i], bezelPoints[next], upperGirdlePoints[ug_next])
  }

  // --- GIRDLE BAND (32 triangles) ---
  for (let i = 0; i < 16; i++) {
    const next = (i + 1) % 16
    addFace(upperGirdlePoints[i], upperGirdlePoints[next], girdlePoints[i])
    addFace(upperGirdlePoints[next], girdlePoints[next], girdlePoints[i])
  }

  // ============================================
  // BUILD PAVILION FACETS
  // Pavilion facets face DOWNWARD/OUTWARD
  // ============================================

  // --- LOWER GIRDLE FACETS (32 triangles) ---
  for (let i = 0; i < 16; i++) {
    const next = (i + 1) % 16
    addFace(girdlePoints[i], girdlePoints[next], lowerGirdlePoints[i])
    addFace(lowerGirdlePoints[i], girdlePoints[next], lowerGirdlePoints[next])
  }

  // --- PAVILION MAIN FACETS ---
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8
    const lg0 = i * 2           
    const lg1 = i * 2 + 1       
    const lg2 = (i * 2 + 2) % 16 
    
    // Triangle 1: lg0 -> lg1 -> pavilionMain[i]
    addFace(lowerGirdlePoints[lg0], lowerGirdlePoints[lg1], pavilionMainPoints[i])
    // Triangle 2: lg1 -> pavilionMain[next] -> pavilionMain[i]
    addFace(lowerGirdlePoints[lg1], pavilionMainPoints[next], pavilionMainPoints[i])
    // Triangle 3: lg1 -> lg2 -> pavilionMain[next]
    addFace(lowerGirdlePoints[lg1], lowerGirdlePoints[lg2], pavilionMainPoints[next])
  }
  
  // Fill gaps between pavilion mains 
  for (let i = 0; i < 8; i++) {
    const prev = (i + 7) % 8
    const lg0 = i * 2
    addFace(lowerGirdlePoints[lg0], pavilionMainPoints[i], pavilionMainPoints[prev])
  }

  // --- CULET (8 triangles) ---
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8
    addFace(pavilionMainPoints[i], pavilionMainPoints[next], culet)
  }

  // ============================================
  // CREATE GEOMETRY
  // ============================================

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertices), 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()

  return geometry
}

export function useBrilliantCut(params: GemGeometryParams, flatShading: boolean = false): THREE.BufferGeometry {
  return useMemo(() => {
    const baseGeometry = createBrilliantCutGeometry(params)
    
    if (!flatShading) {
      return baseGeometry
    }
    
    const geometry = new THREE.BufferGeometry()
    const indices = baseGeometry.index!.array
    const positions = baseGeometry.attributes.position
    
    const newPositions: number[] = []
    const newNormals: number[] = []
    
    for (let i = 0; i < indices.length; i += 3) {
      const i0 = indices[i]
      const i1 = indices[i + 1]
      const i2 = indices[i + 2]
      
      const v0x = positions.getX(i0), v0y = positions.getY(i0), v0z = positions.getZ(i0)
      const v1x = positions.getX(i1), v1y = positions.getY(i1), v1z = positions.getZ(i1)
      const v2x = positions.getX(i2), v2y = positions.getY(i2), v2z = positions.getZ(i2)
      
      newPositions.push(v0x, v0y, v0z)
      newPositions.push(v1x, v1y, v1z)
      newPositions.push(v2x, v2y, v2z)
      
      const dx1 = v1x - v0x, dy1 = v1y - v0y, dz1 = v1z - v0z
      const dx2 = v2x - v0x, dy2 = v2y - v0y, dz2 = v2z - v0z
      
      const nx = dy1 * dz2 - dz1 * dy2
      const ny = dz1 * dx2 - dx1 * dz2
      const nz = dx1 * dy2 - dy1 * dx2
      
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz)
      const invLen = len > 0 ? 1 / len : 0
      const fnx = nx * invLen
      const fny = ny * invLen
      const fnz = nz * invLen
      
      newNormals.push(fnx, fny, fnz)
      newNormals.push(fnx, fny, fnz)
      newNormals.push(fnx, fny, fnz)
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(newPositions), 3))
    geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(newNormals), 3))
    
    baseGeometry.dispose()
    return geometry
  }, [params, flatShading])
}
