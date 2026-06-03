import React, { useState, useRef } from 'react'
import { Check, X } from 'lucide-react'

interface SwipeableDemandCardProps {
  children: React.ReactNode
  onAccept: () => void
  onDecline: () => void
  darkMode: boolean
  isPending: boolean
}

export default function SwipeableDemandCard({ children, onAccept, onDecline, darkMode, isPending }: SwipeableDemandCardProps) {
  const [translateX, setTranslateX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const startX = useRef(0)
  const currentX = useRef(0)
  const cardRef = useRef<HTMLDivElement>(null)

  const threshold = 80

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isPending) return
    startX.current = e.touches[0].clientX
    setIsDragging(true)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !isPending) return
    currentX.current = e.touches[0].clientX
    const diff = currentX.current - startX.current
    
    // Adiciona resistência ao arrastar
    const resistantDiff = diff * 0.6
    
    // Limita o arraste máximo visual
    if (resistantDiff > 120) setTranslateX(120)
    else if (resistantDiff < -120) setTranslateX(-120)
    else setTranslateX(resistantDiff)
  }

  const handleTouchEnd = () => {
    if (!isDragging || !isPending) return
    setIsDragging(false)
    
    if (translateX > threshold) {
      onAccept()
      setTranslateX(500) // Anima saída
    } else if (translateX < -threshold) {
      onDecline()
      setTranslateX(-500) // Anima saída
    } else {
      setTranslateX(0) // Retorna ao estado original com bounce
    }
  }

  const opacityCheck = Math.min(Math.max(translateX / threshold, 0), 1)
  const opacityCross = Math.min(Math.max(-translateX / threshold, 0), 1)

  return (
    <div className="relative w-full rounded-2xl touch-pan-y select-none bg-slate-100 dark:bg-slate-800/50 overflow-hidden">
      {/* Background Underneath */}
      {isPending && (
        <div className="absolute inset-0 flex items-center justify-between px-6 z-0 pointer-events-none">
          <div className="flex items-center gap-2 transition-opacity" style={{ opacity: opacityCheck, transform: `scale(${0.8 + opacityCheck * 0.2})` }}>
            <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white shadow-lg">
              <Check size={20} strokeWidth={3} />
            </div>
            <span className="text-green-600 font-bold text-sm hidden md:block">Aceitar</span>
          </div>
          <div className="flex items-center gap-2 transition-opacity" style={{ opacity: opacityCross, transform: `scale(${0.8 + opacityCross * 0.2})` }}>
            <span className="text-red-600 font-bold text-sm hidden md:block">Recusar</span>
            <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center text-white shadow-lg">
              <X size={20} strokeWidth={3} />
            </div>
          </div>
        </div>
      )}

      {/* The Card */}
      <div
        ref={cardRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`relative z-10 w-full rounded-2xl bg-white dark:bg-slate-900 ${!isDragging ? 'transition-transform duration-300 ease-out' : ''}`}
        style={{ transform: `translateX(${translateX}px)` }}
      >
        {children}
      </div>
    </div>
  )
}
