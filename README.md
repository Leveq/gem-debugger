This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

# 💎 Gem Debugger

An interactive 3D gem visualization tool built with Next.js, React Three Fiber, and TypeScript. This project demonstrates advanced 3D geometry generation, real-time rendering, and interactive controls for debugging and exploring brilliant-cut gemstone properties.

![Gem Debugger Screenshot](https://img.shields.io/badge/Next.js-16.1-black?style=flat&logo=next.js)
![React Three Fiber](https://img.shields.io/badge/R3F-9.5-blue?style=flat)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat&logo=typescript)

## 🎯 Project Purpose

This application allows users to interactively explore and debug the geometric properties of brilliant-cut gemstones in real-time. Perfect for understanding how different facet arrangements, angles, and optical properties affect a gem's appearance.

## ✨ Key Features

### 🔷 Advanced Geometry Generation
- **57-Facet Brilliant Cut**: Procedurally generated geometry matching real-world diamond cutting standards
  - 33 crown facets (table, star, bezel, and upper girdle facets)
  - 24 pavilion facets (main pavilion and lower girdle facets)
- **Parametric Control**: Adjust crown angles, pavilion depth, table size, and more
- **Flat Shading Mode**: Toggle between smooth and faceted rendering to visualize individual facets

### 🎨 Realistic Rendering
- **PBR Materials**: Physically-based refraction using `MeshRefractionMaterial` from drei
- **Index of Refraction (IOR)**: Adjustable from 1.0 to 3.0 (diamond IOR ≈ 2.42)
- **Chromatic Aberration**: Simulates light dispersion for realistic rainbow effects
- **Environment Mapping**: HDR environment reflections with adjustable intensity
- **Multi-bounce Raytracing**: Up to 6 light bounces for accurate internal reflections

### 🎮 Interactive Controls
- **Click + Drag**: Rotate the gem in 3D space
- **Mouse Wheel**: Zoom in/out
- **Real-time Parameters**: Live controls for all geometry and material properties using Leva
- **Auto-rotation & Wobble**: Animated presentation modes
- **Mobile Responsive**: Touch controls for mobile devices

### 🛠️ Developer Features
- **Copy to Clipboard**: Export current gem parameters as code
- **Stats Overlay**: Toggle FPS and render statistics
- **Reference Grid**: Optional grid for spatial reference

## 🏗️ Technical Architecture

### Project Structure
```
gem-debugger/
├── src/
│   ├── app/
│   │   ├── page.tsx           # Main landing page
│   │   ├── layout.tsx         # Root layout with fonts
│   │   └── globals.css        # Global styles (Tailwind)
│   └── components/
│       └── gem/
│           ├── GemViewer.tsx      # Canvas setup & controls
│           ├── Gem.tsx            # Gem mesh & material
│           ├── useBrilliantCut.ts # Geometry generation
│           └── types.ts           # TypeScript interfaces
├── components/            # Duplicate structure (compatibility)
├── next.config.ts        # Next.js configuration
├── tsconfig.json         # TypeScript configuration
└── package.json          # Dependencies
```

### Core Technologies

**Framework & Runtime**
- **Next.js 16.1**: React framework with App Router
- **React 19.2**: Latest React with concurrent features
- **TypeScript 5**: Full type safety

**3D Rendering**
- **Three.js 0.182**: WebGL 3D library
- **React Three Fiber 9.5**: React renderer for Three.js
- **@react-three/drei 10.7**: Useful helpers and abstractions

**UI & Styling**
- **Tailwind CSS 4**: Utility-first CSS framework
- **Leva 0.10**: GUI controls for real-time parameter adjustment

### Key Implementation Details

#### 1. Geometry Generation ([`useBrilliantCut.ts`](src/components/gem/useBrilliantCut.ts))

The brilliant-cut geometry is generated procedurally using mathematical principles:

```typescript
// Crown facets slope outward from table to girdle
const getCrownRadiusAtHeight = (height: number) => {
  return Math.max(
    tableRadius, 
    girdleRadius - height * Math.tan(crownAngleRad)
  )
}

// Pavilion includes a "bulge" for more realistic shape
const getPavilionRadiusAtDepth = (depthRatio: number) => {
  const depth = depthRatio * pavilionDepth
  const baseRadiusReduction = depth * Math.tan(pavilionAngleRad)
  const baseRadius = girdleRadius - baseRadiusReduction
  const bulgeAmount = Math.sin(Math.PI * depthRatio * 1.2) 
    * pavilionBulge * girdleRadius * (1 - depthRatio)
  return Math.max(0, baseRadius + bulgeAmount)
}
```

**Vertex Ring Topology:**
- Table corners at 0°, 45°, 90°, 135°... (8 points)
- Star facet points at 22.5°, 67.5°... (between table corners)
- Bezel points aligned with table corners
- 16 upper/lower girdle points for finer detail

**Flat Shading Implementation:**
- Duplicates vertices for each triangle
- Calculates face normals via cross product
- Ensures sharp facet edges instead of smooth interpolation

#### 2. Material System ([`Gem.tsx`](src/components/gem/Gem.tsx))

```tsx
<MeshRefractionMaterial
  envMap={envMap}              // HDR environment
  bounces={5}                  // Internal reflections
  aberrationStrength={0.01}    // Chromatic dispersion
  ior={1.93}                   // Refractive index
  fresnel={0}                  // Edge brightness
  color="#ffffff"              // Base tint
  fastChroma={false}           // High-quality dispersion
  toneMapped={false}           // Preserve HDR colors
/>
```

#### 3. Interaction System

**Pointer Tracking:**
- Uses Pointer Events API (mouse + touch unified)
- Tracks `pointerId` to handle multi-touch correctly
- Prevents conflicts with OrbitControls

**State Management:**
```typescript
const [isDragging, setIsDragging] = useState(false)
const [rotation, setRotation] = useState({ x: 0, y: 0 })
const activePointerId = useRef<number | null>(null)

// Only respond to the pointer we're tracking
if (activePointerId.current !== e.pointerId) return
```

**Animation Loop:**
```typescript
useFrame((state, delta) => {
  if (isDragging || hasManualRotation) {
    // Manual control takes priority
    gemRef.current.rotation.x = baseTiltX + rotation.x
    gemRef.current.rotation.y = rotation.y
  } else if (autoRotate) {
    // Smooth auto-rotation
    gemRef.current.rotation.y += delta * rotationSpeed
  }
  
  // Optional wobble effect
  if (wobble) {
    const wobbleX = Math.sin(time * wobbleSpeed) * wobbleAmount
    gemRef.current.rotation.x = baseTiltX + wobbleX
  }
})
```

#### 4. Performance Optimizations

- **useMemo**: Geometry only regenerates when parameters change
- **Dynamic Import**: GemViewer loaded client-side only (`ssr: false`)
- **Geometry Disposal**: Old geometries properly cleaned up to prevent memory leaks
- **Suspense Boundaries**: Smooth loading with React Suspense

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm, yarn, pnpm, or bun

### Installation

```bash
# Clone the repository
git clone https://github.com/Leveq/gem-debugger.git
cd gem-debugger

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

## 🎮 Usage

### Basic Controls
1. **Rotate**: Click and drag on the gem
2. **Zoom**: Scroll wheel
3. **Adjust Properties**: Use the control panel (desktop only)
4. **Copy Values**: Click "📋 Copy Values" to export current settings

### Recommended Starting Values

**Classic Diamond:**
```typescript
tableRadius: 0.12
crownHeight: 0.05
girdleRadius: 0.27
pavilionDepth: 0.33
crownAngle: 34.5°
pavilionAngle: 40.75°
ior: 2.42
```

**Modern Brilliant:**
```typescript
tableRadius: 0.15
crownHeight: 0.06
girdleRadius: 0.30
pavilionDepth: 0.35
crownAngle: 35°
pavilionAngle: 40.5°
ior: 2.42
```

## 📚 Learning Resources

This project demonstrates:

- **3D Geometry Generation**: Procedural mesh creation with Three.js
- **React Three Fiber**: Declarative 3D in React
- **TypeScript Best Practices**: Type-safe 3D development
- **Next.js App Router**: Modern React framework patterns
- **Performance Optimization**: Memoization, cleanup, and efficient rendering
- **Interactive Controls**: Pointer events, state management, animation loops

## 🤝 Contributing

This is a portfolio/learning project, but suggestions are welcome! Feel free to:
- Open issues for bugs or feature requests
- Submit PRs for improvements
- Use this code as a learning reference

## 📄 License

MIT License - feel free to use this code for learning or in your own projects.

## 🔗 Links

- **Live Demo**: [https://leveq.dev/diamond-debug](https://leveq.dev/diamond-debug)
- **Portfolio**: [https://leveq.dev/](https://leveq.dev/)
- **GitHub**: [@Leveq](https://github.com/Leveq)

## 🙏 Acknowledgments

- **Three.js**: Amazing 3D library
- **Pmndrs**: React Three Fiber and drei
- **Vercel**: Next.js framework
- Gemological Institute of America (GIA) for brilliant-cut specifications

---

Built with ❤️ by Kacy L | 2026
