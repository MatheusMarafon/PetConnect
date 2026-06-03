import React from 'react'

interface StatusChipProps {
  status: string
  paymentStatus?: string
  darkMode: boolean
  className?: string
}

export default function StatusChip({ status, paymentStatus, darkMode, className = '' }: StatusChipProps) {
  const getStatusConfig = () => {
    if (status === 'pending') return { color: 'text-slate-500', bg: darkMode ? 'bg-slate-500/10' : 'bg-slate-50', border: darkMode ? 'border-slate-500/20' : 'border-slate-200', label: 'Pendente' }
    if (status === 'confirmed' && paymentStatus === 'pending') return { color: 'text-brand-500', bg: darkMode ? 'bg-brand-500/10' : 'bg-brand-50', border: darkMode ? 'border-brand-500/20' : 'border-brand-200', label: 'Aguardando Pagamento' }
    if (status === 'confirmed' && paymentStatus === 'paid') return { color: 'text-blue-500', bg: darkMode ? 'bg-blue-500/10' : 'bg-blue-50', border: darkMode ? 'border-blue-500/20' : 'border-blue-200', label: 'Confirmado' }
    if (status === 'in_progress') return { color: 'text-yellow-500', bg: darkMode ? 'bg-yellow-500/10' : 'bg-yellow-50', border: darkMode ? 'border-yellow-500/20' : 'border-yellow-200', label: 'Em Andamento' }
    if (status === 'completed') return { color: 'text-green-500', bg: darkMode ? 'bg-green-500/10' : 'bg-green-50', border: darkMode ? 'border-green-500/20' : 'border-green-200', label: 'Concluído' }
    if (status === 'cancelled') return { color: 'text-red-500', bg: darkMode ? 'bg-red-500/10' : 'bg-red-50', border: darkMode ? 'border-red-500/20' : 'border-red-200', label: 'Recusado' }
    
    return { color: 'text-slate-500', bg: darkMode ? 'bg-slate-500/10' : 'bg-slate-50', border: darkMode ? 'border-slate-500/20' : 'border-slate-200', label: 'Desconhecido' }
  }

  const config = getStatusConfig()

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider ${config.bg} ${config.border} ${config.color} ${className}`}>
      <span className="text-[10px] leading-none mb-[1px]">●</span>
      {config.label}
    </div>
  )
}
