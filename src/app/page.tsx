'use client'

import dynamic from 'next/dynamic'

const GemViewer = dynamic(
  () => import('@/components/gem/GemViewer'),
  { ssr: false }
)

export default function Home() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-8">
      <div className="flex flex-col items-center gap-6 w-full max-w-4xl">
        <header className="text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Gem Debugger</h1>
          <p className="text-gray-400">
            <span className="text-cyan-400 font-semibold">Click + Drag</span> gem to rotate | 
            Scroll to zoom | Use controls to adjust properties
          </p>
        </header>
        
        <div className="w-full aspect-square max-w-2xl bg-white rounded-2xl border border-gray-700 shadow-2xl overflow-hidden">
          <GemViewer />
        </div>

        <footer className="text-center text-gray-500 text-sm">
          React Three Fiber | MeshRefractionMaterial | Brilliant Cut Geometry
        </footer>
      </div>
    </div>
  )
}
