export interface GemGeometryParams {
  tableRadius: number
  crownHeight: number
  girdleRadius: number
  pavilionDepth: number
  segments: number
  crownAngle: number
  pavilionAngle: number
  pavilionBulge: number
}

export interface GemPreset {
  ior: number
  color: string
  aberrationStrength: number
  fastChroma: boolean
  envMapIntensity: number
  fresnel: number
  toneMapped: boolean
}
