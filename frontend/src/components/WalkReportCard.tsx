import React from 'react'
import { Clock, BookOpen, Map, MessageSquare, Share2, Compass } from 'lucide-react'

interface WalkReportCardProps {
  walk: any
  darkMode: boolean
}

export default function WalkReportCard({ walk, darkMode }: WalkReportCardProps) {
  const { started_at, ended_at, report_photo, report_notes, route_coordinates, duration_minutes, price, pet, walker_name } = walk

  const calculateDuration = () => {
    if (!started_at || !ended_at) return `${duration_minutes} minutos`
    const diff = new Date(ended_at).getTime() - new Date(started_at).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 60) {
      return `${mins} minutos`
    }
    const hrs = Math.floor(mins / 60)
    const remMins = mins % 60
    return `${hrs}h ${remMins}min`
  }

  const parseRoutePoints = (): { x: number; y: number }[] => {
    try {
      if (!route_coordinates) return []
      const parsed = JSON.parse(route_coordinates)
      if (Array.isArray(parsed)) {
        return parsed.map((pt: any) => ({
          x: pt[0] || 0,
          y: pt[1] || 0
        }))
      }
    } catch (e) {}
    return [
      { x: 15, y: 80 },
      { x: 35, y: 40 },
      { x: 50, y: 65 },
      { x: 85, y: 25 }
    ]
  }

  const points = parseRoutePoints()

  const generateWhatsAppShareLink = () => {
    const duration = calculateDuration()
    const isFemale = pet?.gender === 'F'
    const prefix = isFemale ? 'da' : 'do'
    const petName = pet?.name ? `${prefix} ${pet.name}` : 'do Pet'
    
    const message = `*Resumo do Passeio ${petName}* 🐾\n\n` +
      `*Passeador:* ${walker_name || 'Profissional'}\n` +
      `*Duração Real:* ${duration}\n` +
      `*Valor:* R$ ${price}\n` +
      `*Status:* Concluído com sucesso!\n\n` +
      `*Observações do Passeador:*\n"${report_notes || 'Tudo ocorreu muito bem no passeio!'}"\n\n` +
      `Enviado via *PetConnect*`
    
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`
  }

  const cardBg = darkMode ? 'bg-slate-900/25 border-white/5' : 'bg-white/45 border-slate-200/40'
  const textPrimary = darkMode ? 'text-white' : 'text-slate-800'
  const textSecondary = darkMode ? 'text-slate-400' : 'text-slate-500'

  return (
    <div className={`backdrop-blur-md p-6 rounded-3xl border shadow-lg space-y-5 transition-all duration-300 ${cardBg}`}>
      <div className="flex items-center justify-between border-b pb-3.5 border-slate-200/20">
        <div>
          <h4 className={`font-bold text-sm md:text-base ${textPrimary}`}>Relatório do Passeio</h4>
          <span className={`text-[10px] uppercase font-bold tracking-wider text-brand-500`}>Check-out Realizado</span>
        </div>
        <a
          href={generateWhatsAppShareLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-semibold py-1.5 px-3 rounded-xl transition-all"
        >
          <Share2 size={12} />
          Compartilhar
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {report_photo && (
          <div className="relative rounded-2xl overflow-hidden border border-slate-200/10 shadow-sm aspect-video">
            <img src={report_photo} alt="Foto do passeio" className="w-full h-full object-cover" />
            <div className="absolute bottom-2 left-2 bg-slate-950/60 text-white text-[9px] font-bold px-2 py-0.5 rounded-md backdrop-blur-sm">
              Foto Real do Passeio
            </div>
          </div>
        )}

        <div className={`flex flex-col justify-between p-4 rounded-2xl border ${darkMode ? 'bg-white/[0.01] border-white/5' : 'bg-slate-50/60 border-slate-200/45'}`}>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-brand-500" />
              <div>
                <span className="text-[10px] uppercase font-bold block text-slate-400">Tempo de Atividade</span>
                <span className={`text-xs font-semibold ${textPrimary}`}>{calculateDuration()}</span>
              </div>
            </div>

            {report_notes && (
              <div className="flex items-start gap-2">
                <BookOpen size={14} className="text-brand-500 mt-0.5" />
                <div>
                  <span className="text-[10px] uppercase font-bold block text-slate-400">Observações</span>
                  <p className={`text-xs italic leading-relaxed ${darkMode ? 'text-slate-350' : 'text-slate-650'}`}>
                    "{report_notes}"
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {route_coordinates && (
        <div className="space-y-2">
          <span className="text-[10px] uppercase font-bold block text-slate-400 flex items-center gap-1">
            <Map size={12} className="text-brand-500" />
            Mapa do Percurso
          </span>
          <div className={`w-full h-48 rounded-3xl border overflow-hidden relative shadow-inner ${darkMode ? 'bg-gradient-to-br from-slate-900 to-slate-950 border-white/5' : 'bg-gradient-to-br from-slate-100 to-slate-200 border-slate-200'}`}>
            <svg className="w-full h-full text-brand-500" style={{ filter: 'drop-shadow(0 0 10px rgba(16,185,129,0.3))' }}>
              <path d="M 0 50% Q 25% 25% 50% 50% T 100% 50%" stroke={darkMode ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)"} strokeWidth="2" fill="none" />
              <path d="M 10% 20% L 90% 80%" stroke={darkMode ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)"} strokeWidth="2" fill="none" />
              
              {points.length > 1 && (
                <>
                  <path
                    d={`M ${points.map(p => `${p.x}% ${p.y}%`).join(' L ')}`}
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    className="opacity-80"
                  />
                  <g>
                    <circle cx={`${points[0].x}%`} cy={`${points[0].y}%`} r="6" fill="#3b82f6" className="shadow-lg" />
                    <circle cx={`${points[0].x}%`} cy={`${points[0].y}%`} r="12" fill="#3b82f6" className="animate-ping opacity-20" />
                  </g>
                  <g>
                    <circle cx={`${points[points.length - 1].x}%`} cy={`${points[points.length - 1].y}%`} r="8" fill="#10b981" />
                    <circle cx={`${points[points.length - 1].x}%`} cy={`${points[points.length - 1].y}%`} r="16" fill="#10b981" className="animate-ping opacity-20" />
                  </g>
                </>
              )}
            </svg>
            <div className="absolute top-3 left-3 bg-slate-950/80 text-white text-[10px] px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1.5 backdrop-blur-md border border-white/10 shadow-lg">
              <Compass size={12} className="text-brand-400" />
              GPS Tracking Ativo
            </div>
            <div className="absolute bottom-3 right-3 text-[10px] text-white font-bold bg-slate-950/80 px-3 py-1 rounded-lg backdrop-blur-md border border-white/10 shadow-lg">
              Destino Alcançado
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
