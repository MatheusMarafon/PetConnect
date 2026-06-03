import React, { useState, useEffect, useRef } from 'react'
import { CheckCircle, Star, DollarSign, LogOut, Settings, User as UserIcon, Check, X, Info, MessageSquare, Play } from 'lucide-react'
import SwipeableDemandCard from './SwipeableDemandCard'
import PetAvatar from './UI/PetAvatar'
import StatusChip from './UI/StatusChip'
import FeedbackButton from './UI/FeedbackButton'
import ChatModal from './UI/ChatModal'

interface WalkerDashboardProps {
  user: any
  token: string
  onLogout: () => void
  darkMode: boolean
  onOpenSettings: () => void
}

export default function WalkerDashboard({ user, token, onLogout, darkMode, onOpenSettings }: WalkerDashboardProps) {
  const [activeTab, setActiveTab] = useState<'walks' | 'wallet'>('walks')
  const [currentUser, setCurrentUser] = useState(user)
  const [walks, setWalks] = useState<any[]>([])
  const [isFetchingWalks, setIsFetchingWalks] = useState(true)

  const [chatWalkId, setChatWalkId] = useState<string | null>(null)
  const [chatReceiver, setChatReceiver] = useState<any>(null)
  const [incomingChatMessage, setIncomingChatMessage] = useState<any>(null)
  const ws = useRef<WebSocket | null>(null)

  const [unreadChats, setUnreadChats] = useState<Record<string, boolean>>({})
  const chatWalkIdRef = useRef<string | null>(null)

  useEffect(() => {
    chatWalkIdRef.current = chatWalkId
  }, [chatWalkId])

  useEffect(() => {
    const websocket = new WebSocket(`${import.meta.env.VITE_WS_URL}/ws/${currentUser.id}`)
    ws.current = websocket
    websocket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type === 'refresh') {
          fetchWalks()
        } else if (data.type === 'chat_message') {
          setIncomingChatMessage(data.message)
          if (chatWalkIdRef.current !== data.message.walk_id) {
            setUnreadChats(prev => ({ ...prev, [data.message.walk_id]: true }))
          }
        }
      } catch (e) {}
    }
    return () => {
      websocket.close()
    }
  }, [currentUser.id])

  const DemandCardSkeleton = ({ darkMode }: { darkMode: boolean }) => (
    <div className={`p-4 border rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm ${
      darkMode ? 'bg-white/[0.02] border-white/5' : 'bg-white border-slate-100'
    }`}>
      <div className="flex items-start gap-4 w-full md:w-auto animate-pulse">
        <div className={`h-12 w-12 rounded-xl ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}></div>
        <div className="space-y-2 flex-1">
          <div className={`h-4 w-40 rounded ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}></div>
          <div className={`h-3 w-56 rounded ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}></div>
        </div>
      </div>
      <div className="flex items-center gap-2 animate-pulse w-full md:w-auto">
        <div className={`h-8 w-24 rounded-xl ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}></div>
        <div className={`h-8 w-24 rounded-xl ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}></div>
      </div>
    </div>
  )

  useEffect(() => {
    fetchWalks()
  }, [])

  useEffect(() => {
    setCurrentUser(user)
  }, [user])

  const fetchWalks = async () => {
    setIsFetchingWalks(true)
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/walks/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setWalks(data)
      }
    } catch (e) {} finally {
      setIsFetchingWalks(false)
    }
  }

  const handleAcceptWalk = async (walkId: string) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/walks/${walkId}/accept`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        fetchWalks()
      }
    } catch (e) {}
  }

  const handleDeclineWalk = async (walkId: string) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/walks/${walkId}/decline`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        fetchWalks()
      }
    } catch (e) {}
  }

  const [completeWalkId, setCompleteWalkId] = useState<string | null>(null)
  const [reportPhoto, setReportPhoto] = useState<string>('')
  const [reportNotes, setReportNotes] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleStartWalk = async (walkId: string) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/walks/${walkId}/start`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        fetchWalks()
      }
    } catch (e) {}
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setReportPhoto(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!completeWalkId) return
    setIsSubmitting(true)
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/walks/${completeWalkId}/complete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          report_photo: reportPhoto,
          report_notes: reportNotes,
          route_coordinates: JSON.stringify([[15, 80], [35, 40], [55, 65], [85, 25]])
        })
      })
      if (res.ok) {
        setCompleteWalkId(null)
        setReportPhoto('')
        setReportNotes('')
        fetchWalks()
      }
    } catch (e) {} finally {
      setIsSubmitting(false)
    }
  }



  // Estatísticas
  const totalCompleted = walks.filter(w => w.status === 'completed').length
  const totalEarnings = walks.filter(w => w.status === 'completed' && w.payment_status === 'paid')
                            .reduce((acc, curr) => acc + parseFloat(curr.price), 0)
  const pendingEarnings = walks.filter(w => (w.status === 'confirmed' || w.status === 'pending' || w.status === 'in_progress') && w.payment_status === 'pending')
                            .reduce((acc, curr) => acc + parseFloat(curr.price), 0)

  const cardClass = `backdrop-blur-md p-6 rounded-3xl border shadow-lg transition-all duration-300 ${
    darkMode ? 'bg-slate-900/20 border-white/5' : 'bg-white/45 border-slate-200/40'
  }`

  const inputClass = `w-full px-3.5 py-2 rounded-xl text-sm focus:outline-none focus:border-brand-500 transition-colors ${
    darkMode ? 'bg-white/[0.02] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-800'
  }`

  const labelClass = `block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
    darkMode ? 'text-slate-400' : 'text-slate-500'
  }`

  const textPrimary = darkMode ? 'text-white' : 'text-slate-800'
  const textSecondary = darkMode ? 'text-slate-400' : 'text-slate-500'

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      {/* Header */}
      <div className={`backdrop-blur-md p-6 rounded-3xl border shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors duration-300 ${
        darkMode ? 'bg-slate-900/20 border-white/5' : 'bg-white/45 border-slate-200/40'
      }`}>
        <div>
          <h2 className={`text-2xl font-bold ${textPrimary}`}>Olá, {currentUser.full_name.split(' ')[0]}!</h2>
          <p className={`${textSecondary} text-sm`}>Painel do Passeador • {currentUser.address}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('walks')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'walks' 
                ? 'bg-brand-600 text-white shadow-md' 
                : darkMode 
                  ? 'bg-white/[0.04] border border-white/5 text-slate-300 hover:bg-white/[0.08]' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Passeios
          </button>
          <button
            onClick={() => setActiveTab('wallet')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'wallet' 
                ? 'bg-brand-600 text-white shadow-md' 
                : darkMode 
                  ? 'bg-white/[0.04] border border-white/5 text-slate-300 hover:bg-white/[0.08]' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Carteira
          </button>
          <button
            onClick={onLogout}
            className={`flex items-center gap-1.5 px-4 py-2 border rounded-xl text-xs font-semibold transition-all shadow-sm ${
              darkMode 
                ? 'border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/[0.05]' 
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <LogOut size={12} />
            Sair
          </button>
        </div>
      </div>

      {activeTab === 'walks' && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className={cardClass + " flex items-center gap-4"}>
              <div className="p-3 bg-yellow-500/10 rounded-2xl text-yellow-400 border border-yellow-500/20">
                <Star className="fill-yellow-400 text-yellow-400" size={24} />
              </div>
              <div>
                <span className="text-xs text-slate-450 block font-semibold">Avaliação Média</span>
                <span className={`text-xl font-bold ${textPrimary} font-sans`}>
                  {currentUser.walker_profile?.rating_avg > 0 ? parseFloat(currentUser.walker_profile.rating_avg).toFixed(1) : 'Sem avaliações'}
                </span>
              </div>
            </div>

            <div 
              className={cardClass + " flex items-center gap-4 cursor-pointer hover:scale-[1.02] hover:border-brand-500/50"}
              onClick={() => setActiveTab('wallet')}
              title="Ver Extrato"
            >
              <div className="p-3 bg-brand-500/10 rounded-2xl text-brand-400 border border-brand-500/20">
                <DollarSign size={24} />
              </div>
              <div>
                <span className="text-xs text-slate-455 block font-semibold">Ganhos Totais</span>
                <span className={`text-xl font-bold ${textPrimary} font-sans`}>R$ {totalEarnings.toFixed(2)}</span>
              </div>
            </div>

            <div className={cardClass + " flex items-center gap-4"}>
              <div className="p-3 bg-brand-500/10 rounded-2xl text-brand-400 border border-brand-500/20">
                <CheckCircle size={24} />
              </div>
              <div>
                <span className="text-xs text-slate-460 block font-semibold">Passeios Realizados</span>
                <span className={`text-xl font-bold ${textPrimary} font-sans`}>{totalCompleted}</span>
              </div>
            </div>
          </div>

          {/* Bookings List */}
          <div className={cardClass + " space-y-4"}>
            <h3 className={`font-bold text-lg ${textPrimary}`}>Passeios Solicitados / Agendados</h3>

            {isFetchingWalks ? (
              <div className="space-y-4">
                <DemandCardSkeleton darkMode={darkMode} />
                <DemandCardSkeleton darkMode={darkMode} />
                <DemandCardSkeleton darkMode={darkMode} />
              </div>
            ) : walks.length === 0 ? (
              <p className={`${textSecondary} text-xs text-center py-10`}>Nenhuma solicitação de passeio no momento.</p>
            ) : (
              <div className="space-y-4 overflow-hidden px-1">
                {walks.map((wk) => (
                  <SwipeableDemandCard
                    key={wk.id}
                    isPending={wk.status === 'pending'}
                    onAccept={() => handleAcceptWalk(wk.id)}
                    onDecline={() => handleDeclineWalk(wk.id)}
                    darkMode={darkMode}
                  >
                    <div className={`p-4 border rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 ${
                      darkMode ? 'bg-slate-900 border-white/5 hover:bg-slate-800' : 'bg-white border-slate-100 hover:bg-slate-50'
                    }`}>
                    <div className="flex items-start gap-4">
                      <PetAvatar size={wk.pet?.size || 'medium'} name={wk.pet?.name || 'P'} photoBase64={wk.pet?.photo_base64} darkMode={darkMode} className="h-12 w-12 text-sm" />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold text-sm ${textPrimary}`}>Pet: {wk.pet?.name} ({wk.pet?.breed})</span>
                          <StatusChip status={wk.status} paymentStatus={wk.payment_status} darkMode={darkMode} />
                        </div>
                        <p className={`text-xs ${textSecondary}`}>
                          Data: {new Date(wk.scheduled_at).toLocaleString('pt-BR')} • {wk.duration_minutes} min • Ganho: R$ {wk.price}
                        </p>
                        {wk.pet?.special_notes && (
                          <p className={`text-xs italic ${textSecondary}`}>Notas: {wk.pet.special_notes}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {wk.tutor_id && (
                        <FeedbackButton
                          onClick={() => {
                            setChatWalkId(wk.id)
                            setUnreadChats(prev => ({ ...prev, [wk.id]: false }))
                            setChatReceiver({
                              id: wk.tutor_id,
                              name: wk.tutor_name,
                              petName: wk.pet?.name,
                              petPhoto: wk.pet?.photo_base64
                            })
                          }}
                          className="relative flex items-center gap-1 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold py-2 px-3.5 rounded-xl shadow-sm"
                        >
                          <MessageSquare size={12} />
                          Chat
                          {unreadChats[wk.id] && (
                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white shadow-sm animate-pulse"></span>
                          )}
                        </FeedbackButton>
                      )}

                      {wk.status === 'pending' && (
                        <div className="flex gap-2">
                          <FeedbackButton
                            onClick={() => handleAcceptWalk(wk.id)}
                            className="flex items-center gap-1 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold py-1.5 px-3.5 rounded-xl shadow-sm"
                          >
                            <Check size={12} />
                            Aceitar
                          </FeedbackButton>
                          <FeedbackButton
                            onClick={() => handleDeclineWalk(wk.id)}
                            className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold py-1.5 px-3.5 rounded-xl shadow-sm"
                          >
                            <X size={12} />
                            Recusar
                          </FeedbackButton>
                        </div>
                      )}

                      {wk.status === 'confirmed' && wk.payment_status === 'paid' && (
                        <FeedbackButton
                          onClick={() => handleStartWalk(wk.id)}
                          className="flex items-center gap-1 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold py-1.5 px-3.5 rounded-xl shadow-sm"
                        >
                          <Play size={12} />
                          Iniciar Passeio
                        </FeedbackButton>
                      )}

                      {wk.status === 'in_progress' && (
                        <FeedbackButton
                          onClick={() => setCompleteWalkId(wk.id)}
                          className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold py-1.5 px-3.5 rounded-xl shadow-sm"
                        >
                          <CheckCircle size={12} />
                          Concluir Passeio
                        </FeedbackButton>
                      )}
                    </div>
                  </div>
                </SwipeableDemandCard>
              ))}
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'wallet' && (
        <div className="space-y-6 animate-fadeIn">
          <div className={cardClass + " flex flex-col md:flex-row gap-6 items-center"}>
            <div className={`p-8 rounded-3xl flex-1 text-center w-full border shadow-inner ${darkMode ? 'bg-brand-900/10 border-brand-500/20' : 'bg-brand-50 border-brand-200/50'}`}>
               <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 ${darkMode ? 'text-brand-400' : 'text-brand-700'}`}>Saldo Disponível</h3>
               <span className={`text-4xl font-black font-sans ${textPrimary}`}>R$ {totalEarnings.toFixed(2)}</span>
            </div>
            <div className={`p-8 rounded-3xl flex-1 text-center w-full border shadow-inner ${darkMode ? 'bg-yellow-900/10 border-yellow-500/20' : 'bg-yellow-50 border-yellow-200/50'}`}>
               <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 ${darkMode ? 'text-yellow-400' : 'text-yellow-700'}`}>A Receber (Agendado)</h3>
               <span className={`text-4xl font-black font-sans ${textPrimary}`}>R$ {pendingEarnings.toFixed(2)}</span>
            </div>
          </div>
          
          <div className={cardClass}>
            <h3 className={`font-bold text-lg mb-4 ${textPrimary}`}>Histórico de Lançamentos</h3>
            <div className="space-y-3">
              {walks.length === 0 ? (
                 <p className={`${textSecondary} text-xs text-center py-6`}>Nenhum lançamento encontrado.</p>
              ) : (
                walks.slice().sort((a,b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()).map(wk => (
                  <div key={wk.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${darkMode ? 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04]' : 'bg-white border-slate-100 hover:bg-slate-50'}`}>
                    <div className="flex flex-col">
                      <span className={`font-bold text-sm ${textPrimary}`}>Passeio com {wk.pet?.name || 'Pet'}</span>
                      <span className={`text-[10px] ${textSecondary}`}>{new Date(wk.scheduled_at).toLocaleString('pt-BR')}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className={`font-black text-sm ${wk.payment_status === 'paid' ? 'text-green-500' : textSecondary}`}>
                        {wk.payment_status === 'paid' ? '+' : ''}R$ {parseFloat(wk.price).toFixed(2)}
                      </span>
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-lg border mt-1 ${
                        wk.payment_status === 'paid' 
                          ? darkMode ? 'text-green-400 border-green-400/20 bg-green-400/10' : 'text-green-700 border-green-200 bg-green-50'
                          : wk.status === 'cancelled'
                            ? darkMode ? 'text-red-400 border-red-400/20 bg-red-400/10' : 'text-red-700 border-red-200 bg-red-50'
                            : darkMode ? 'text-yellow-400 border-yellow-400/20 bg-yellow-400/10' : 'text-yellow-700 border-yellow-200 bg-yellow-50'
                      }`}>
                        {wk.status === 'cancelled' ? 'Cancelado' : wk.payment_status === 'paid' ? 'Pago' : 'Pendente'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {completeWalkId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className={`w-full max-w-lg backdrop-blur-xl rounded-3xl border shadow-2xl p-6 transition-all duration-300 ${
            darkMode ? 'bg-slate-900/90 border-white/10' : 'bg-white/90 border-slate-200'
          }`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className={`text-lg font-bold ${textPrimary}`}>Finalizar Passeio</h3>
              <button 
                onClick={() => {
                  setCompleteWalkId(null)
                  setReportPhoto('')
                  setReportNotes('')
                }}
                className={`p-1.5 rounded-lg transition-colors ${
                  darkMode ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
                }`}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCompleteSubmit} className="space-y-5">
              <div>
                <label className={labelClass}>Foto do Pet durante o passeio</label>
                <div className="mt-1 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-4 transition-all relative overflow-hidden group cursor-pointer border-brand-500/30 hover:border-brand-500 bg-brand-500/[0.02]">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    required
                  />
                  {reportPhoto ? (
                    <img src={reportPhoto} alt="Preview" className="max-h-48 rounded-xl object-cover" />
                  ) : (
                    <div className="text-center py-4">
                      <div className="text-brand-500 mb-2 flex justify-center">
                        <CheckCircle size={32} />
                      </div>
                      <p className={`text-xs font-semibold ${textPrimary}`}>Clique para enviar uma foto</p>
                      <p className="text-[10px] text-slate-500 mt-1">PNG, JPG ou GIF</p>
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label className={labelClass}>Observações / Relatório</label>
                <textarea
                  value={reportNotes}
                  onChange={(e) => setReportNotes(e.target.value)}
                  className={`${inputClass} min-h-[100px] resize-none`}
                  placeholder="Escreva como foi o passeio, comportamento do pet, etc."
                  required
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setCompleteWalkId(null)
                    setReportPhoto('')
                    setReportNotes('')
                  }}
                  className={`px-4.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    darkMode ? 'border-white/10 text-slate-300 hover:bg-white/[0.05]' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !reportPhoto}
                  className={`px-5 py-2 rounded-xl text-xs font-semibold bg-green-600 hover:bg-green-700 text-white shadow-md transition-all flex items-center gap-1.5 ${
                    (isSubmitting || !reportPhoto) ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {isSubmitting ? 'Salvando...' : 'Finalizar Passeio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {chatWalkId && chatReceiver && (
        <ChatModal
          walkId={chatWalkId}
          walkTitle="Chat do Passeio"
          receiverId={chatReceiver.id}
          receiverName={chatReceiver.name}
          petPhoto={chatReceiver.petPhoto}
          petName={chatReceiver.petName}
          currentUser={user}
          darkMode={darkMode}
          token={token}
          onClose={() => {
            setChatWalkId(null)
            setChatReceiver(null)
            setIncomingChatMessage(null)
          }}
          incomingMessage={incomingChatMessage}
        />
      )}
    </div>
  )
}
