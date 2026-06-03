import React, { useState, useEffect } from 'react'
import { X, User, Phone, MapPin, DollarSign, Info, Save } from 'lucide-react'

interface SettingsSidebarProps {
  isOpen: boolean
  onClose: () => void
  user: any
  token: string
  onUpdateUser: (updatedUser: any) => void
  darkMode: boolean
}

export default function SettingsSidebar({ isOpen, onClose, user, token, onUpdateUser, darkMode }: SettingsSidebarProps) {
  const [editName, setEditName] = useState(user.full_name)
  const [editPhone, setEditPhone] = useState(user.phone)
  const [editAddress, setEditAddress] = useState(user.address || '')
  
  // Walker specific
  const [editBio, setEditBio] = useState(user.walker_profile?.bio || '')
  const [editPrice, setEditPrice] = useState(user.walker_profile?.price_per_hour || '50')
  const [editAvailable, setEditAvailable] = useState(user.walker_profile?.is_available ?? true)

  const [loading, setLoading] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // Update form fields when user prop changes
  useEffect(() => {
    setEditName(user.full_name)
    setEditPhone(user.phone)
    setEditAddress(user.address || '')
    setEditBio(user.walker_profile?.bio || '')
    setEditPrice(user.walker_profile?.price_per_hour || '50')
    setEditAvailable(user.walker_profile?.is_available ?? true)
  }, [user])

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value
    const digits = rawValue.replace(/\D/g, '')
    let formatted = digits
    if (digits.length > 2) {
      formatted = `(${digits.slice(0, 2)}) ` + digits.slice(2)
    }
    if (digits.length > 7) {
      formatted = `(${digits.slice(0, 2)}) ` + digits.slice(2, 7) + '-' + digits.slice(7, 11)
    }
    setEditPhone(formatted)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSuccessMsg('')
    setErrorMsg('')

    const payload: any = {
      full_name: editName,
      phone: editPhone,
      address: editAddress
    }

    if (user.role === 'walker') {
      payload.bio = editBio
      payload.price_per_hour = parseFloat(editPrice)
      payload.is_available = editAvailable
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        const updated = await res.json()
        onUpdateUser(updated)
        setSuccessMsg('Configurações salvas com sucesso!')
        setTimeout(() => {
          setSuccessMsg('')
        }, 3000)
      } else {
        const data = await res.json()
        setErrorMsg(data.detail || 'Erro ao atualizar perfil.')
      }
    } catch (err) {
      setErrorMsg('Erro de conexão ao salvar.')
    } finally {
      setLoading(false)
    }
  }

  const sidebarBg = darkMode 
    ? 'bg-slate-950/80 border-l border-white/10 text-slate-100 shadow-[0_0_50px_rgba(0,0,0,0.8)]' 
    : 'bg-white/90 border-l border-slate-200 text-slate-800 shadow-2xl'

  const inputClass = `w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-brand-500 transition-colors ${
    darkMode ? 'bg-white/[0.02] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-850'
  }`

  const labelClass = `block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
    darkMode ? 'text-slate-400' : 'text-slate-500'
  }`

  return (
    <>
      {/* Overlay */}
      <div 
        onClick={onClose}
        className={`fixed inset-0 z-[100] bg-slate-950/40 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Sidebar Drawer */}
      <div className={`fixed right-0 top-0 bottom-0 z-[101] w-full max-w-md backdrop-blur-2xl transition-transform duration-300 ease-out transform ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      } ${sidebarBg}`}>
        <div className="h-full flex flex-col justify-between">
          
          {/* Header */}
          <div className={`p-6 flex items-center justify-between border-b ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
            <div className="flex items-center gap-2">
              <span className={`p-1.5 rounded-xl border ${darkMode ? 'bg-white/[0.03] border-white/10 text-brand-500' : 'bg-brand-50 border-brand-100 text-brand-700'}`}>
                <User size={18} />
              </span>
              <h3 className="font-extrabold text-lg tracking-tight">Minhas Configurações</h3>
            </div>
            <button 
              onClick={onClose}
              className={`p-1.5 rounded-xl border transition-all ${
                darkMode ? 'hover:bg-white/[0.05] border-white/10 text-slate-400 hover:text-white' : 'hover:bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800'
              }`}
            >
              <X size={18} />
            </button>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto p-6 space-y-5">
            {successMsg && (
              <div className="bg-green-500/10 text-green-400 text-xs p-3.5 rounded-xl border border-green-500/20 animate-pulse">
                {successMsg}
              </div>
            )}
            {errorMsg && (
              <div className="bg-red-500/10 text-red-400 text-xs p-3.5 rounded-xl border border-red-500/20">
                {errorMsg}
              </div>
            )}

            <div>
              <label className={labelClass}>Nome Completo</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className={inputClass}
                placeholder="Ex: João Silva"
              />
            </div>

            <div>
              <label className={labelClass}>Telefone</label>
              <input
                type="text"
                required
                value={editPhone}
                onChange={handlePhoneChange}
                className={inputClass}
                placeholder="(11) 99999-9999"
                maxLength={15}
              />
            </div>

            <div>
              <label className={labelClass}>Endereço/Cidade</label>
              <input
                type="text"
                required
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                className={inputClass}
                placeholder="Ex: Itatiba - SP"
              />
            </div>

            {user.role === 'walker' && (
              <div className={`space-y-4 p-4 rounded-2xl border ${
                darkMode ? 'bg-white/[0.01] border-white/5' : 'bg-slate-50 border-slate-100'
              }`}>
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-500">Perfil do Passeador</h4>
                
                <div>
                  <label className={labelClass}>Valor por Hora (R$)</label>
                  <input
                    type="number"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className={inputClass}
                    placeholder="Ex: 50"
                  />
                </div>

                <div className="flex items-center py-2">
                  <label className={`flex items-center gap-2.5 text-sm font-semibold cursor-pointer ${
                    darkMode ? 'text-slate-300' : 'text-slate-700'
                  }`}>
                    <input
                      type="checkbox"
                      checked={editAvailable}
                      onChange={(e) => setEditAvailable(e.target.checked)}
                      className={`h-4.5 w-4.5 rounded-lg text-brand-600 focus:ring-brand-500 ${
                        darkMode ? 'bg-white/[0.02] border-white/10' : 'border-slate-300'
                      }`}
                    />
                    Disponível para receber passeios
                  </label>
                </div>

                <div>
                  <label className={labelClass}>Biografia</label>
                  <textarea
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    className={`w-full px-3.5 py-2 rounded-xl text-sm focus:outline-none focus:border-brand-500 h-24 resize-none transition-colors ${
                      darkMode ? 'bg-white/[0.02] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-850'
                    }`}
                    placeholder="Fale um pouco sobre você e sua experiência..."
                  />
                </div>
              </div>
            )}
          </form>

          {/* Footer Action */}
          <div className={`p-6 border-t flex gap-3 ${darkMode ? 'border-white/5 bg-slate-950/40' : 'border-slate-100 bg-slate-50'}`}>
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 py-3 rounded-xl text-sm font-semibold border transition-colors ${
                darkMode ? 'bg-white/[0.02] hover:bg-white/[0.06] border-white/10 text-slate-350' : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-600'
              }`}
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 bg-brand-600 hover:bg-brand-700 text-white py-3 rounded-xl text-sm font-semibold transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Save size={16} />
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
          </div>

        </div>
      </div>
    </>
  )
}
