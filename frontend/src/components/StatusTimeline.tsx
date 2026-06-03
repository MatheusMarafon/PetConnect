import React from 'react'
import { Check, Clock, XCircle } from 'lucide-react'

interface StatusTimelineProps {
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
  darkMode: boolean
}

export default function StatusTimeline({ status, darkMode }: StatusTimelineProps) {
  if (status === 'cancelled') {
    return (
      <div className={`mt-4 p-3 rounded-xl border flex items-center gap-2 ${
        darkMode ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-red-50 border-red-200 text-red-600'
      }`}>
        <XCircle size={16} />
        <span className="text-xs font-bold">Passeio Cancelado / Recusado</span>
      </div>
    )
  }

  const steps = [
    { id: 'pending', label: 'Solicitado' },
    { id: 'confirmed', label: 'Aceito' },
    { id: 'in_progress', label: 'Em Andamento' },
    { id: 'completed', label: 'Finalizado' }
  ]

  const getCurrentIndex = () => {
    switch (status) {
      case 'pending': return 0
      case 'confirmed': return 1
      case 'in_progress': return 2
      case 'completed': return 3
      default: return 0
    }
  }

  const currentIndex = getCurrentIndex()

  return (
    <div className="mt-4 pt-4 border-t border-slate-200/10 w-full">
      <div className="relative flex justify-between items-center w-full max-w-sm mx-auto">
        {/* Background Line */}
        <div className={`absolute top-1/2 left-0 right-0 h-1 -translate-y-1/2 rounded-full ${darkMode ? 'bg-white/10' : 'bg-slate-200'} z-0`} />
        
        {/* Progress Line */}
        <div 
          className="absolute top-1/2 left-0 h-1 -translate-y-1/2 rounded-full bg-brand-500 transition-all duration-500 ease-in-out z-0" 
          style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, index) => {
          const isCompleted = index < currentIndex
          const isActive = index === currentIndex
          const isPending = index > currentIndex

          return (
            <div key={step.id} className="relative z-10 flex flex-col items-center gap-1.5 bg-transparent">
              <div 
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all duration-300 shadow-sm ${
                  isCompleted 
                    ? 'bg-brand-500 text-white border-2 border-brand-500' 
                    : isActive
                      ? 'bg-brand-500 text-white border-2 border-brand-400 ring-2 ring-brand-500/30'
                      : darkMode 
                        ? 'bg-slate-800 border-2 border-white/20 text-slate-500' 
                        : 'bg-white border-2 border-slate-300 text-slate-400'
                }`}
              >
                {isCompleted ? <Check size={12} strokeWidth={3} /> : isActive ? <Clock size={12} className="animate-pulse" /> : index + 1}
              </div>
              <span className={`text-[9px] uppercase font-bold tracking-wider absolute top-8 whitespace-nowrap ${
                isActive 
                  ? 'text-brand-500' 
                  : isCompleted 
                    ? (darkMode ? 'text-slate-300' : 'text-slate-600') 
                    : (darkMode ? 'text-slate-600' : 'text-slate-400')
              }`}>
                {step.label}
              </span>
            </div>
          )
        })}
      </div>
      <div className="h-6" /> {/* Spacer for the absolute labels */}
    </div>
  )
}
