import React, { useState, useEffect } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface AuthProps {
  onAuthSuccess: (user: any, token: string) => void
  darkMode: boolean
}

export default function Auth({ onAuthSuccess, darkMode }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true)
  const [role, setRole] = useState<'tutor' | 'walker'>('tutor')
  const [email, setEmail] = useState(() => localStorage.getItem('petconnect_saved_email') || '')
  const [password, setPassword] = useState(() => localStorage.getItem('petconnect_saved_password') || '')
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [pricePerHour, setPricePerHour] = useState('50')
  const [bio, setBio] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [processedCat, setProcessedCat] = useState('')
  const [processedDog, setProcessedDog] = useState('')

  useEffect(() => {
    const colorRgb = darkMode ? [16, 185, 129] : [5, 150, 105]

    const imgCombined = new Image()
    imgCombined.src = '/pets_combined.png'
    imgCombined.onload = () => {
      const W = imgCombined.width
      const H = imgCombined.height

      const catCanvas = document.createElement('canvas')
      const catW = W * 0.5
      const catH = H * 0.6
      catCanvas.width = catW
      catCanvas.height = catH
      const ctxCat = catCanvas.getContext('2d')
      if (ctxCat) {
        ctxCat.drawImage(imgCombined, W * 0.5, 0, catW, catH, 0, 0, catW, catH)
        const imgData = ctxCat.getImageData(0, 0, catW, catH)
        const data = imgData.data
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i+1]
          const b = data[i+2]
          if (r > 240 && g > 240 && b > 240) {
            data[i+3] = 0
          } else {
            data[i] = colorRgb[0]
            data[i+1] = colorRgb[1]
            data[i+2] = colorRgb[2]
          }
        }
        ctxCat.putImageData(imgData, 0, 0)
        setProcessedCat(catCanvas.toDataURL())
      }

      const dogCanvas = document.createElement('canvas')
      const dogW = W * 0.5
      const dogH = H * 0.6
      dogCanvas.width = dogW
      dogCanvas.height = dogH
      const ctxDog = dogCanvas.getContext('2d')
      if (ctxDog) {
        ctxDog.drawImage(imgCombined, 0, H * 0.4, dogW, dogH, 0, 0, dogW, dogH)
        const imgData = ctxDog.getImageData(0, 0, dogW, dogH)
        const data = imgData.data
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i+1]
          const b = data[i+2]
          if (r > 240 && g > 240 && b > 240) {
            data[i+3] = 0
          } else {
            data[i] = colorRgb[0]
            data[i+1] = colorRgb[1]
            data[i+2] = colorRgb[2]
          }
        }
        ctxDog.putImageData(imgData, 0, 0)
        setProcessedDog(dogCanvas.toDataURL())
      }
    }
  }, [darkMode])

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
    setPhone(formatted)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const url = isLogin ? `${import.meta.env.VITE_API_URL}/auth/login` : `${import.meta.env.VITE_API_URL}/auth/register`
    const lat = -23.550520 + (Math.random() - 0.5) * 0.05
    const lon = -46.633308 + (Math.random() - 0.5) * 0.05

    const payload = isLogin 
      ? { email, password }
      : {
          user: {
            email,
            password,
            full_name: fullName,
            phone,
            role,
            latitude: lat,
            longitude: lon,
            address
          },
          walker_profile: role === 'walker' ? {
            bio,
            price_per_hour: parseFloat(pricePerHour),
            is_available: true
          } : null
        }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || 'Ocorreu um erro na autenticação')
      }

      if (isLogin) {
        if (rememberMe) {
          localStorage.setItem('petconnect_saved_email', email)
          localStorage.setItem('petconnect_saved_password', password)
        } else {
          localStorage.removeItem('petconnect_saved_email')
          localStorage.removeItem('petconnect_saved_password')
        }
      }

      onAuthSuccess(data.user, data.access_token)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const inputClass = `w-full px-4 py-2 rounded-xl text-sm focus:outline-none focus:border-brand-500 transition-colors ${
    darkMode ? 'bg-white/[0.02] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-800'
  }`

  const labelClass = `block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
    darkMode ? 'text-slate-400' : 'text-slate-500'
  }`

  return (
    <div className="relative w-full max-w-md flex justify-center items-center">
      <div className={`w-full backdrop-blur-xl rounded-3xl border transform transition-all duration-300 hover:scale-[1.01] ${
        darkMode ? 'bg-slate-950/40 border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]' : 'bg-white border-slate-200/60 shadow-xl'
      }`}>
      <div className={`relative px-6 py-8 text-center flex flex-col items-center border-b rounded-t-3xl ${
        darkMode ? 'bg-gradient-to-b from-white/[0.04] to-transparent border-white/5' : 'bg-gradient-to-b from-brand-50 to-transparent border-slate-100'
      }`}>
        <div className="relative h-16 w-16 mb-5">
          <img 
            src="/logo.png" 
            alt="PetConnect Logo" 
            className={`h-16 w-16 object-contain p-2.5 rounded-2xl border animate-pulse ${
              darkMode ? 'bg-white/[0.04] border-white/10 shadow-[0_0_20px_rgba(16,185,129,0.2)]' : 'bg-white border-slate-100 shadow-sm'
            }`} 
          />
        </div>
        <h2 className={`text-3xl font-extrabold tracking-tight ${
          darkMode ? 'bg-gradient-to-r from-white via-slate-100 to-brand-500 bg-clip-text text-transparent' : 'text-slate-800'
        }`}>
          PetConnect
        </h2>
        <p className={`mt-2 text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          {isLogin ? 'Bem-vindo de volta! Entre na sua conta.' : 'Crie sua conta para começar.'}
        </p>
        {processedCat && (
          <img
            src={processedCat}
            alt="Gato"
            className="absolute bottom-0 right-8 h-[190px] w-auto pointer-events-none z-20 translate-y-[100%]"
          />
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-5 rounded-b-3xl overflow-hidden">
        {error && (
          <div className={`text-sm p-3.5 rounded-xl border animate-pulse ${
            darkMode ? 'bg-red-950/50 text-red-400 border-red-800/40' : 'bg-red-50 text-red-600 border-red-200'
          }`}>
            {error}
          </div>
        )}

        {!isLogin && (
          <div className="transition-all duration-300">
            <label className={labelClass}>Tipo de Perfil</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('tutor')}
                className={`py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 border ${
                  role === 'tutor' 
                    ? darkMode
                      ? 'bg-brand-500/10 border-brand-500/40 text-brand-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                      : 'bg-brand-50 border-brand-500 text-brand-700 shadow-sm' 
                    : darkMode
                      ? 'bg-white/[0.02] border-white/10 text-slate-400 hover:bg-white/[0.05] hover:text-white'
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                Tutor de Pet
              </button>
              <button
                type="button"
                onClick={() => setRole('walker')}
                className={`py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 border ${
                  role === 'walker' 
                    ? darkMode
                      ? 'bg-brand-500/10 border-brand-500/40 text-brand-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                      : 'bg-brand-50 border-brand-500 text-brand-700 shadow-sm'
                    : darkMode
                      ? 'bg-white/[0.02] border-white/10 text-slate-400 hover:bg-white/[0.05] hover:text-white'
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                Passeador
              </button>
            </div>
          </div>
        )}

        {!isLogin && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <label className={labelClass}>Nome Completo</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputClass}
                placeholder="Ex: João Silva"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Telefone</label>
                <input
                  type="text"
                  required
                  value={phone}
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
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className={inputClass}
                  placeholder="Ex: São Paulo - SP"
                />
              </div>
            </div>

            {role === 'walker' && (
              <div className={`space-y-3 p-4 rounded-2xl border transition-all duration-300 ${
                darkMode ? 'bg-white/[0.01] border-white/5' : 'bg-slate-50 border-slate-100'
              }`}>
                <div>
                  <label className={labelClass}>Preço por Hora (R$)</label>
                  <input
                    type="number"
                    required
                    value={pricePerHour}
                    onChange={(e) => setPricePerHour(e.target.value)}
                    className={inputClass}
                    placeholder="Ex: 50"
                  />
                </div>
                <div>
                  <label className={labelClass}>Biografia</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className={`w-full px-4 py-2 rounded-xl text-sm focus:outline-none focus:border-brand-500 h-20 resize-none transition-all duration-300 ${
                      darkMode ? 'bg-white/[0.02] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}
                    placeholder="Conte sobre sua experiência com cães..."
                  />
                </div>
              </div>
            )}
          </div>
        )}

        <div>
          <label className={labelClass}>E-mail</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="seuemail@exemplo.com"
          />
        </div>

        <div>
          <label className={labelClass}>Senha</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${
                darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {isLogin && (
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <label htmlFor="rememberMe" className={`text-xs font-semibold select-none ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              Lembrar e-mail e senha
            </label>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-500 hover:to-brand-600 text-white font-semibold py-3 rounded-xl text-sm transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50 transform hover:-translate-y-0.5 active:translate-y-0"
        >
          {loading ? 'Processando...' : isLogin ? 'Entrar' : 'Cadastrar'}
        </button>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin)
              setError('')
            }}
            className="text-brand-600 hover:text-brand-700 text-sm font-semibold transition-colors"
          >
            {isLogin ? 'Não tem uma conta? Cadastre-se' : 'Já tem uma conta? Entre aqui'}
          </button>
        </div>
      </form>
    </div>
    </div>
  )
}
