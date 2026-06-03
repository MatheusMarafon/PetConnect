import React, { useState, useEffect, useRef } from 'react'
import { Plus, Search, Calendar, Star, CheckCircle, CreditCard, LogOut, MessageSquare, Camera, Settings, User as UserIcon, AlertCircle, Filter } from 'lucide-react'
import WalkReportCard from './WalkReportCard'
import StatusTimeline from './StatusTimeline'
import PetAvatar from './UI/PetAvatar'
import StatusChip from './UI/StatusChip'
import FeedbackButton from './UI/FeedbackButton'
import ChatModal from './UI/ChatModal'

const WalkerCardSkeleton = ({ darkMode }: { darkMode: boolean }) => (
  <div className={`p-4 border rounded-2xl flex flex-col justify-between gap-3 shadow-sm ${
    darkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'
  }`}>
    <div className="animate-pulse">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className={`h-4 w-32 rounded ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}></div>
          <div className={`h-3 w-24 rounded ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}></div>
        </div>
        <div className={`h-5 w-12 rounded-xl ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}></div>
      </div>
      <div className="mt-4 space-y-2">
        <div className={`h-3 w-full rounded ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}></div>
        <div className={`h-3 w-2/3 rounded ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}></div>
      </div>
    </div>
    <div className={`flex items-center justify-between border-t pt-2.5 ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
      <div className={`h-4 w-16 rounded animate-pulse ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}></div>
      <div className={`h-8 w-8 rounded-xl animate-pulse ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}></div>
    </div>
  </div>
)

interface TutorDashboardProps {
  user: any
  token: string
  onLogout: () => void
  darkMode: boolean
  onOpenSettings: () => void
}

export default function TutorDashboard({ user, token, onLogout, darkMode, onOpenSettings }: TutorDashboardProps) {
  const [activeTab, setActiveTab] = useState<'walkers' | 'walks'>('walkers')
  const [currentUser, setCurrentUser] = useState(user)

  // Pets
  const [pets, setPets] = useState<any[]>([])
  const [newPetName, setNewPetName] = useState('')
  const [newPetBreed, setNewPetBreed] = useState('')
  const [newPetAge, setNewPetAge] = useState('')
  const [newPetSize, setNewPetSize] = useState('medium')
  const [newPetGender, setNewPetGender] = useState('M')
  const [newPetNotes, setNewPetNotes] = useState('')
  const [newPetPhoto, setNewPetPhoto] = useState('')
  const [showAddPet, setShowAddPet] = useState(false)

  // Passeadores
  const [walkers, setWalkers] = useState<any[]>([])
  const [searchDistance, setSearchDistance] = useState('10')
  const [searching, setSearching] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [searchMinRating, setSearchMinRating] = useState('')
  const [searchMaxPrice, setSearchMaxPrice] = useState('')
  const [searchDate, setSearchDate] = useState('')
  const [searchTime, setSearchTime] = useState('')

  // Agendamentos
  const [walks, setWalks] = useState<any[]>([])

  // Agendar passeio
  const [selectedWalker, setSelectedWalker] = useState<any>(null)
  const [selectedPetId, setSelectedPetId] = useState('')
  const [scheduleDate, setScheduleDate] = useState('')
  const [scheduleTime, setScheduleTime] = useState('')
  const [duration, setDuration] = useState('60')
  const [bookingError, setBookingError] = useState('')

  // Avaliação
  const [reviewWalkId, setReviewWalkId] = useState<string | null>(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  
  // Chat
  const [chatWalkId, setChatWalkId] = useState<string | null>(null)
  const [chatReceiver, setChatReceiver] = useState<any>(null)
  const [incomingChatMessage, setIncomingChatMessage] = useState<any>(null)
  const ws = useRef<WebSocket | null>(null)

  // Onboarding
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [onboardingStep, setOnboardingStep] = useState(1)

  useEffect(() => {
    const hasSeen = localStorage.getItem('petconnect_onboarding')
    if (!hasSeen) {
      setShowOnboarding(true)
    }
  }, [])

  const closeOnboarding = () => {
    setShowOnboarding(false)
    localStorage.setItem('petconnect_onboarding', 'true')
  }

  // Notificação Tempo Real
  const [toast, setToast] = useState<{title: string, message: string} | null>(null)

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
        } else if (data.type === 'WALK_ACCEPTED' || data.type === 'WALK_DECLINED') {
          setToast({ title: data.title, message: data.message })
          fetchWalks()
          setTimeout(() => setToast(null), 5000)
        }
      } catch (e) {}
    }
    return () => {
      websocket.close()
    }
  }, [currentUser.id])

  useEffect(() => {
    fetchPets()
    fetchWalks()
    searchWalkers()
  }, [])

  useEffect(() => {
    setCurrentUser(user)
  }, [user])

  const fetchPets = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/pets/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setPets(data)
      }
    } catch (e) {}
  }

  const fetchWalks = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/walks/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setWalks(data)
      }
    } catch (e) {}
  }

  const searchWalkers = async () => {
    setSearching(true)
    try {
      let url = `${import.meta.env.VITE_API_URL}/users/walkers?lat=${currentUser.latitude}&lon=${currentUser.longitude}&max_distance_km=${searchDistance}`
      if (searchMinRating) url += `&min_rating=${searchMinRating}`
      if (searchMaxPrice) url += `&max_price=${searchMaxPrice}`
      if (searchDate) url += `&date=${searchDate}`
      if (searchTime) url += `&time=${searchTime}`

      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setWalkers(data)
      }
    } catch (e) {}
    setSearching(false)
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setNewPetPhoto(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleAddPet = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/pets/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newPetName,
          breed: newPetBreed,
          age: parseInt(newPetAge),
          size: newPetSize,
          gender: newPetGender,
          photo_base64: newPetPhoto,
          special_notes: newPetNotes
        })
      })
      if (res.ok) {
        setNewPetName('')
        setNewPetBreed('')
        setNewPetAge('')
        setNewPetNotes('')
        setNewPetPhoto('')
        setNewPetGender('M')
        setShowAddPet(false)
        fetchPets()
      }
    } catch (e) {}
  }

  const handleBookWalk = async (e: React.FormEvent) => {
    e.preventDefault()
    setBookingError('')
    if (!selectedPetId) {
      setBookingError('Por favor, selecione um Pet.')
      return
    }
    if (!scheduleDate || !scheduleTime) {
      setBookingError('Por favor, selecione a data e o horário.')
      return
    }

    const scheduledAt = new Date(`${scheduleDate}T${scheduleTime}`).toISOString()

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/walks/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          walker_id: selectedWalker.id,
          pet_id: selectedPetId,
          scheduled_at: scheduledAt,
          duration_minutes: parseInt(duration)
        })
      })

      if (res.ok) {
        setSelectedWalker(null)
        fetchWalks()
        setActiveTab('walks')
      } else {
        const data = await res.json()
        setBookingError(data.detail || 'Erro ao agendar passeio.')
      }
    } catch (e) {
      setBookingError('Erro de conexão ao agendar.')
    }
  }

  const handlePay = async (walkId: string) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/walks/${walkId}/pay`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        fetchWalks()
      }
    } catch (e) {}
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reviewWalkId) return

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/reviews/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          walk_id: reviewWalkId,
          rating: reviewRating,
          comment: reviewComment
        })
      })
      if (res.ok) {
        setReviewWalkId(null)
        setReviewComment('')
        setReviewRating(5)
        fetchWalks()
        searchWalkers()
      }
    } catch (e) {}
  }



  const cardClass = `backdrop-blur-md p-6 rounded-3xl border shadow-lg transition-all duration-300 ${
    darkMode ? 'bg-slate-900/20 border-white/5' : 'bg-white/45 border-slate-200/40'
  }`

  const inputClass = `w-full px-3.5 py-2 rounded-xl text-xs focus:outline-none focus:border-brand-500 transition-colors ${
    darkMode ? 'bg-white/[0.02] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-800'
  }`

  const labelClass = `block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
    darkMode ? 'text-slate-400' : 'text-slate-500'
  }`

  const textPrimary = darkMode ? 'text-white' : 'text-slate-800'
  const textSecondary = darkMode ? 'text-slate-400' : 'text-slate-500'

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fadeIn relative">
      {/* Modals and Overlays */}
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

      {/* Onboarding Modal */}
      {showOnboarding && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md p-6 rounded-3xl shadow-2xl relative transition-all ${darkMode ? 'bg-slate-900 border border-white/10 text-white' : 'bg-white border border-slate-200 text-slate-800'}`}>
            <div className="flex justify-between items-center mb-6">
              <span className="text-xs font-bold text-brand-500 uppercase tracking-wider">Passo {onboardingStep} de 3</span>
              <button onClick={closeOnboarding} className="text-[10px] uppercase tracking-wider opacity-50 hover:opacity-100 font-bold">Pular onboarding</button>
            </div>

            {/* Progress Bar */}
            <div className={`w-full h-1.5 rounded-full mb-8 overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
              <div className="h-full bg-brand-500 transition-all duration-500 ease-in-out" style={{ width: `${(onboardingStep / 3) * 100}%` }} />
            </div>

            {onboardingStep === 1 && (
              <div className="text-center space-y-4 animate-fadeIn">
                <div className="w-16 h-16 bg-brand-500/10 text-brand-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plus size={32} />
                </div>
                <h3 className="text-xl font-bold">Cadastre seu pet</h3>
                <p className="text-sm opacity-80 leading-relaxed">O primeiro passo é adicionar seu melhor amigo à plataforma. Assim, os passeadores saberão com quem vão passear!</p>
                <button onClick={() => {
                  setShowAddPet(true)
                  setOnboardingStep(2)
                }} className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-xl mt-4 transition-all">
                  Abrir Formulário de Pet
                </button>
              </div>
            )}

            {onboardingStep === 2 && (
              <div className="text-center space-y-4 animate-fadeIn">
                <div className="w-16 h-16 bg-brand-500/10 text-brand-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search size={32} />
                </div>
                <h3 className="text-xl font-bold">Encontre um passeador</h3>
                <p className="text-sm opacity-80 leading-relaxed">Você pode buscar passeadores próximos à sua localização, ver avaliações e comparar preços em tempo real.</p>
                <button onClick={() => {
                  setActiveTab('walkers')
                  setOnboardingStep(3)
                }} className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-xl mt-4 transition-all">
                  Ir para Busca
                </button>
              </div>
            )}

            {onboardingStep === 3 && (
              <div className="text-center space-y-4 animate-fadeIn">
                <div className="w-16 h-16 bg-brand-500/10 text-brand-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar size={32} />
                </div>
                <h3 className="text-xl font-bold">Agende seu primeiro passeio</h3>
                <p className="text-sm opacity-80 leading-relaxed">Escolha o melhor profissional, selecione o horário ideal e aguarde a confirmação. É simples assim!</p>
                <button onClick={() => {
                  closeOnboarding()
                }} className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-xl mt-4 transition-all">
                  Concluir Onboarding
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl shadow-2xl border flex items-start gap-3 animate-fadeIn ${
          darkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-800'
        }`}>
          <div className="mt-0.5">
            <AlertCircle size={20} className={toast.title.includes('Aceito') ? 'text-green-500' : 'text-red-500'} />
          </div>
          <div>
            <h4 className="font-bold text-sm">{toast.title}</h4>
            <p className="text-xs opacity-80 mt-1">{toast.message}</p>
          </div>
          <button onClick={() => setToast(null)} className="ml-4 opacity-50 hover:opacity-100 font-bold">✕</button>
        </div>
      )}

      {/* Header */}
      <div className={`backdrop-blur-md p-6 rounded-3xl border shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors duration-300 ${
        darkMode ? 'bg-slate-900/20 border-white/5' : 'bg-white/45 border-slate-200/40'
      }`}>
        <div>
          <h2 className={`text-2xl font-bold font-sans ${textPrimary}`}>Olá, {currentUser.full_name.split(' ')[0]}!</h2>
          <p className={`${textSecondary} text-sm`}>Painel do Tutor • {currentUser.address}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('walkers')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'walkers' 
                ? 'bg-brand-600 text-white shadow-md' 
                : darkMode 
                  ? 'bg-white/[0.04] border border-white/5 text-slate-300 hover:bg-white/[0.08]' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Passeadores
          </button>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pets Section */}
        <div className="lg:col-span-1 space-y-6">
          <div className={cardClass}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`font-bold text-lg ${textPrimary}`}>Meus Pets</h3>
              <button
                onClick={() => setShowAddPet(!showAddPet)}
                className={`p-1.5 border rounded-xl transition-all ${
                  darkMode 
                    ? 'bg-brand-500/10 hover:bg-brand-500/20 border-brand-500/20 text-brand-400' 
                    : 'bg-brand-50 hover:bg-brand-100 border-brand-200 text-brand-700'
                }`}
              >
                <Plus size={18} />
              </button>
            </div>

            {showAddPet && (
              <form onSubmit={handleAddPet} className={`space-y-3 p-4 rounded-2xl border mb-4 transition-all duration-300 ${
                darkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'
              }`}>
                <input
                  type="text"
                  placeholder="Nome do Pet"
                  required
                  value={newPetName}
                  onChange={(e) => setNewPetName(e.target.value)}
                  className={inputClass}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Raça"
                    required
                    value={newPetBreed}
                    onChange={(e) => setNewPetBreed(e.target.value)}
                    className={inputClass}
                  />
                  <input
                    type="number"
                    placeholder="Idade"
                    required
                    value={newPetAge}
                    onChange={(e) => setNewPetAge(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newPetSize}
                    onChange={(e) => setNewPetSize(e.target.value)}
                    className={`w-full px-3.5 py-2 border rounded-xl text-xs focus:outline-none focus:border-brand-500 ${
                      darkMode ? 'bg-[#0d1511] border-white/10 text-slate-300' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <option value="small">Porte Pequeno</option>
                    <option value="medium">Porte Médio</option>
                    <option value="large">Porte Grande</option>
                    <option value="giant">Porte Gigante</option>
                  </select>
                  <select
                    value={newPetGender}
                    onChange={(e) => setNewPetGender(e.target.value)}
                    className={`w-full px-3.5 py-2 border rounded-xl text-xs focus:outline-none focus:border-brand-500 ${
                      darkMode ? 'bg-[#0d1511] border-white/10 text-slate-300' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <option value="M">Macho</option>
                    <option value="F">Fêmea</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Foto do Pet</label>
                  <label className={`flex items-center justify-center gap-1.5 border border-dashed rounded-xl py-2 text-xs font-semibold cursor-pointer transition-all ${
                    darkMode 
                      ? 'border-white/10 bg-white/[0.01] text-slate-400 hover:bg-white/[0.04]' 
                      : 'border-slate-300 bg-white text-slate-500 hover:bg-slate-50'
                  }`}>
                    <Camera size={14} />
                    Câmera ou Galeria
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                  </label>
                  {newPetPhoto && (
                    <div className="relative mt-2">
                      <img src={newPetPhoto} className={`h-20 w-full object-cover rounded-xl border ${darkMode ? 'border-white/10' : 'border-slate-200'} shadow-sm`} />
                      <button
                        type="button"
                        onClick={() => setNewPetPhoto('')}
                        className="absolute top-1 right-1 bg-red-600 text-white text-[10px] font-bold py-0.5 px-2 rounded-full hover:bg-red-700 transition-colors"
                      >
                        Remover
                      </button>
                    </div>
                  )}
                </div>

                <input
                  type="text"
                  placeholder="Observações..."
                  value={newPetNotes}
                  onChange={(e) => setNewPetNotes(e.target.value)}
                  className={inputClass}
                />
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2 rounded-xl text-xs transition-colors shadow-md">
                    Adicionar
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowAddPet(false)} 
                    className={`flex-1 font-semibold py-2 rounded-xl text-xs border transition-colors ${
                      darkMode 
                        ? 'bg-white/[0.03] hover:bg-white/[0.06] text-slate-300 border-white/10' 
                        : 'bg-white hover:bg-slate-100 text-slate-500 border-slate-200'
                    }`}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            {pets.length === 0 ? (
              <p className={`${textSecondary} text-xs text-center py-6`}>Nenhum pet cadastrado.</p>
            ) : (
              <div className="space-y-3">
                {pets.map((p) => (
                  <div key={p.id} className={`p-3 rounded-2xl border flex items-center justify-between gap-2 transform transition-all duration-300 ${
                    darkMode ? 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04]' : 'bg-slate-50 border-slate-100 hover:bg-slate-100/50'
                  }`}>
                    <div className="flex items-center gap-3">
                      <PetAvatar size={p.size} name={p.name} photoBase64={p.photo_base64} darkMode={darkMode} className="h-10 w-10 text-xs" />
                      <div>
                        <h4 className={`font-bold text-sm ${textPrimary}`}>{p.name}</h4>
                        <p className={`text-xs ${textSecondary}`}>{p.breed} • {p.age} ano(s)</p>
                      </div>
                    </div>
                    <span className={`text-[9px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${
                      darkMode ? 'bg-brand-500/10 border-brand-500/20 text-brand-400' : 'bg-brand-50 border-brand-200 text-brand-700'
                    }`}>
                      {p.size === 'small' && 'P'}
                      {p.size === 'medium' && 'M'}
                      {p.size === 'large' && 'G'}
                      {p.size === 'giant' && 'GG'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Tab-driven Content */}
        <div className="lg:col-span-2 space-y-8">
          {activeTab === 'walkers' && (
            <>
              {selectedWalker && (
                <div className={`backdrop-blur-md p-6 rounded-3xl border space-y-4 animate-fadeIn shadow-2xl ${
                  darkMode ? 'bg-brand-500/5 border-brand-500/20' : 'bg-brand-50/50 border-brand-200'
                }`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className={`font-bold text-lg ${textPrimary}`}>Agendar com {selectedWalker.full_name}</h3>
                      <p className={`text-xs font-semibold ${darkMode ? 'text-brand-400' : 'text-brand-700'}`}>Valor: R$ {selectedWalker.walker_profile.price_per_hour}/hora</p>
                    </div>
                    <button
                      onClick={() => setSelectedWalker(null)}
                      className={`${darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'} text-xs font-semibold`}
                    >
                      Cancelar
                    </button>
                  </div>

                  <form onSubmit={handleBookWalk} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {bookingError && (
                      <div className={`text-xs p-3.5 rounded-xl border ${
                        darkMode ? 'bg-red-950/40 border-red-800/40 text-red-400' : 'bg-red-50 border-red-200 text-red-600'
                      }`}>
                        {bookingError}
                      </div>
                    )}
                    <div>
                      <label className={`block text-[10px] font-bold uppercase mb-1.5 ${darkMode ? 'text-brand-400' : 'text-brand-700'}`}>Selecione o Pet</label>
                      <select
                        value={selectedPetId}
                        onChange={(e) => setSelectedPetId(e.target.value)}
                        className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:border-brand-500 ${
                          darkMode ? 'bg-[#0d1511] border-brand-500/20 text-slate-300' : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <option value="">Selecione...</option>
                        {pets.map((p) => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={`block text-[10px] font-bold uppercase mb-1.5 ${darkMode ? 'text-brand-400' : 'text-brand-700'}`}>Duração</label>
                      <select
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:border-brand-500 ${
                          darkMode ? 'bg-[#0d1511] border-brand-500/20 text-slate-300' : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <option value="30">30 minutos</option>
                        <option value="60">1 hora</option>
                        <option value="90">1 hora e meia</option>
                        <option value="120">2 horas</option>
                      </select>
                    </div>
                    <div>
                      <label className={`block text-[10px] font-bold uppercase mb-1.5 ${darkMode ? 'text-brand-400' : 'text-brand-700'}`}>Data</label>
                      <input
                        type="date"
                        required
                        value={scheduleDate}
                        onChange={(e) => setScheduleDate(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={`block text-[10px] font-bold uppercase mb-1.5 ${darkMode ? 'text-brand-400' : 'text-brand-700'}`}>Horário</label>
                      <input
                        type="time"
                        required
                        value={scheduleTime}
                        onChange={(e) => setScheduleTime(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <FeedbackButton
                      type="submit"
                      className="md:col-span-2 bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-500 hover:to-brand-600 text-white font-semibold py-3 rounded-xl text-sm shadow-md"
                    >
                      Confirmar Agendamento
                    </FeedbackButton>
                  </form>
                </div>
              )}

              {/* Search Walkers */}
              <div className={cardClass}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className={`font-bold text-md md:text-lg font-sans ${textPrimary}`}>Encontrar Passeadores</h3>
                  <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs ${textSecondary}`}>Distância:</span>
                      <select
                        value={searchDistance}
                        onChange={(e) => setSearchDistance(e.target.value)}
                        className={`px-2 py-1.5 border rounded-xl text-xs focus:outline-none focus:border-brand-500 ${
                          darkMode ? 'bg-[#0d1511] border-white/10 text-slate-300' : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <option value="5">5 km</option>
                        <option value="10">10 km</option>
                        <option value="20">20 km</option>
                        <option value="50">50 km</option>
                      </select>
                    </div>
                    <button
                      onClick={() => setShowFilters(!showFilters)}
                      className={`flex items-center justify-center p-2.5 rounded-xl text-xs font-semibold transition-colors flex-shrink-0 ${
                        showFilters 
                          ? 'bg-brand-600 text-white' 
                          : darkMode 
                            ? 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.1]' 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                      title="Filtros Avançados"
                    >
                      <Filter size={14} />
                    </button>
                    <button
                      onClick={searchWalkers}
                      disabled={searching}
                      className="flex items-center justify-center bg-brand-600 hover:bg-brand-700 text-white p-2.5 rounded-xl text-xs font-semibold transition-colors flex-shrink-0"
                      title="Buscar"
                    >
                      <Search size={14} />
                    </button>
                  </div>
                </div>

                {showFilters && (
                  <div className={`p-4 rounded-2xl border mt-4 mb-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 animate-fadeIn ${
                    darkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'
                  }`}>
                    <div>
                      <label className={`block text-[10px] font-bold uppercase mb-1.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Nota Mínima</label>
                      <select
                        value={searchMinRating}
                        onChange={(e) => setSearchMinRating(e.target.value)}
                        className={inputClass}
                      >
                        <option value="">Qualquer</option>
                        <option value="3">3.0+</option>
                        <option value="4">4.0+</option>
                        <option value="4.5">4.5+</option>
                        <option value="4.8">4.8+</option>
                      </select>
                    </div>
                    <div>
                      <label className={`block text-[10px] font-bold uppercase mb-1.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Preço Máx (R$/h)</label>
                      <input
                        type="number"
                        placeholder="Ex: 50"
                        value={searchMaxPrice}
                        onChange={(e) => setSearchMaxPrice(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={`block text-[10px] font-bold uppercase mb-1.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Disponibilidade (Data)</label>
                      <input
                        type="date"
                        value={searchDate}
                        onChange={(e) => setSearchDate(e.target.value)}
                        className={inputClass}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div>
                      <label className={`block text-[10px] font-bold uppercase mb-1.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Hora (Início)</label>
                      <input
                        type="time"
                        value={searchTime}
                        onChange={(e) => setSearchTime(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                {searching ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <WalkerCardSkeleton darkMode={darkMode} />
                    <WalkerCardSkeleton darkMode={darkMode} />
                    <WalkerCardSkeleton darkMode={darkMode} />
                    <WalkerCardSkeleton darkMode={darkMode} />
                  </div>
                ) : walkers.length === 0 ? (
                  <p className={`${textSecondary} text-xs text-center py-8`}>Nenhum passeador disponível na área informada.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {walkers.map((w) => (
                      <div key={w.id} className={`p-4 border rounded-2xl flex flex-col justify-between gap-3 transform transition-all duration-300 hover:scale-[1.02] shadow-sm ${
                        darkMode ? 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04]' : 'bg-slate-50 border-slate-100 hover:bg-slate-100/60'
                      }`}>
                        <div>
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className={`font-bold text-sm ${textPrimary}`}>{w.full_name}</h4>
                              <span className={`text-[10px] ${textSecondary}`}>{w.address}</span>
                            </div>
                            <div className={`flex items-center gap-1 border px-2 py-0.5 rounded-xl text-[10px] font-bold ${
                              darkMode ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                            }`}>
                              <Star size={10} className={`${darkMode ? 'fill-yellow-400 text-yellow-400' : 'fill-yellow-600 text-yellow-600'}`} />
                              {w.walker_profile.rating_avg > 0 ? parseFloat(w.walker_profile.rating_avg).toFixed(1) : 'Novo'}
                            </div>
                          </div>
                          <p className={`text-xs line-clamp-2 mt-2 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{w.walker_profile.bio || 'Sem biografia disponível.'}</p>
                        </div>

                        <div className={`flex items-center justify-between border-t pt-2.5 ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
                          <span className="text-xs font-bold text-brand-500">R$ {w.walker_profile.price_per_hour}/h</span>
                          <button
                            onClick={() => setSelectedWalker(w)}
                            className={`font-semibold p-2 rounded-xl text-xs transition-all duration-300 flex items-center justify-center ${
                              darkMode 
                                ? 'bg-white/[0.05] border border-white/10 hover:bg-brand-600 hover:border-transparent text-white' 
                                : 'bg-brand-50 border border-brand-200 hover:bg-brand-600 hover:text-white hover:border-transparent text-brand-700'
                            }`}
                            title="Agendar passeio"
                          >
                            <Calendar size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'walks' && (
            <div className={cardClass}>
              <h3 className={`font-bold text-lg ${textPrimary}`}>Passeios Agendados</h3>

              {reviewWalkId && (
                <form onSubmit={handleSubmitReview} className={`p-4 rounded-2xl border space-y-3 animate-pulse ${
                  darkMode ? 'bg-yellow-500/5 border-yellow-500/20' : 'bg-yellow-50 border-yellow-200'
                }`}>
                  <div className="flex justify-between items-center">
                    <h4 className={`font-bold text-xs ${darkMode ? 'text-yellow-400' : 'text-yellow-800'}`}>Avaliar Passeio</h4>
                    <button type="button" onClick={() => setReviewWalkId(null)} className={`${darkMode ? 'text-yellow-500/80 hover:text-yellow-400' : 'text-yellow-600 hover:text-yellow-800'} text-xs`}>Fechar</button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs ${darkMode ? 'text-slate-300' : 'text-slate-650'}`}>Nota:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="focus:outline-none"
                      >
                        <Star size={16} className={star <= reviewRating ? 'fill-yellow-400 text-yellow-400' : darkMode ? 'text-slate-600' : 'text-slate-350'} />
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    placeholder="Escreva um comentário..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className={inputClass}
                  />
                  <button type="submit" className="bg-yellow-600 hover:bg-yellow-750 text-white text-xs font-semibold py-1.5 px-4 rounded-lg transition-colors">
                    Enviar Avaliação
                  </button>
                </form>
              )}

              {walks.length === 0 ? (
                <p className={`${textSecondary} text-xs text-center py-8`}>Nenhum agendamento encontrado.</p>
              ) : (
                <div className="space-y-3">
                  {walks.map((wk) => (
                    <div key={wk.id} className="space-y-3">
                      <div className={`p-4 border rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all shadow-sm ${
                        darkMode ? 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04]' : 'bg-white border-slate-100 hover:bg-slate-50'
                      }`}>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`font-bold text-sm ${textPrimary}`}>Passeio com {wk.pet?.name || 'Pet'}</span>
                            <StatusChip status={wk.status} paymentStatus={wk.payment_status} darkMode={darkMode} />
                          </div>
                          <p className={`text-xs ${textSecondary}`}>
                            {new Date(wk.scheduled_at).toLocaleString('pt-BR')} • {wk.duration_minutes} min • R$ {wk.price}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          {wk.walker_id && (
                            <FeedbackButton
                              onClick={() => {
                                setChatWalkId(wk.id)
                                setUnreadChats(prev => ({ ...prev, [wk.id]: false }))
                                setChatReceiver({
                                  id: wk.walker_id,
                                  name: wk.walker_name,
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

                          {wk.payment_status === 'pending' && wk.status !== 'cancelled' && (
                            <button
                              onClick={() => handlePay(wk.id)}
                              className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold py-2 px-4 rounded-xl transition-all duration-300"
                            >
                              <CreditCard size={12} />
                              Pagar (Simulado)
                            </button>
                          )}

                          {wk.payment_status === 'paid' && (
                            <span className={`flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-xl border ${
                              darkMode ? 'text-green-400 bg-green-500/10 border-green-500/20' : 'text-green-700 bg-green-50 border-green-200'
                            }`}>
                              <CheckCircle size={10} />
                              Pago
                            </span>
                          )}

                          {wk.status === 'completed' && !wk.review && (
                            <button
                              onClick={() => setReviewWalkId(wk.id)}
                              className="flex items-center gap-1.5 bg-yellow-600 hover:bg-yellow-750 text-white text-xs font-semibold py-2 px-4 rounded-xl transition-colors"
                            >
                              <MessageSquare size={12} />
                              Avaliar
                            </button>
                          )}

                          {wk.review && (
                            <span className={`text-[10px] font-semibold ${textSecondary}`}>Avaliado</span>
                          )}
                        </div>
                      </div>
                      
                      <StatusTimeline status={wk.status} darkMode={darkMode} />

                      {wk.status === 'completed' && (wk.report_photo || wk.report_notes) && (
                        <WalkReportCard walk={wk} darkMode={darkMode} />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}


        </div>
      </div>
    </div>
  )
}
