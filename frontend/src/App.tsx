import React, { useState, useEffect } from 'react'
import { Sun, Moon } from 'lucide-react'
import Auth from './components/Auth'
import TutorDashboard from './components/TutorDashboard'
import WalkerDashboard from './components/WalkerDashboard'
import SettingsSidebar from './components/SettingsSidebar'

export default function App() {
  const [user, setUser] = useState<any>(null)
  const [token, setToken] = useState<string>('')
  const [initialized, setInitialized] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [processedPuppy, setProcessedPuppy] = useState('')

  useEffect(() => {
    const colorRgb = darkMode ? [16, 185, 129] : [5, 150, 105]
    const imgPuppy = new Image()
    imgPuppy.src = '/sad_puppy.png'
    imgPuppy.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = imgPuppy.width
      canvas.height = imgPuppy.height
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(imgPuppy, 0, 0)
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height)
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
        ctx.putImageData(imgData, 0, 0)
        setProcessedPuppy(canvas.toDataURL())
      }
    }
  }, [darkMode])

  const [trail, setTrail] = useState<{
    type: 'dog' | 'cat';
    top?: string;
    bottom?: string;
    left?: string;
    right?: string;
    transform: string;
  }>({
    type: 'dog',
    top: '15%',
    left: '10%',
    transform: 'rotate(0deg) scale(0.95)'
  });

  useEffect(() => {
    const savedUser = localStorage.getItem('petconnect_user')
    const savedToken = localStorage.getItem('petconnect_token')
    const savedTheme = localStorage.getItem('petconnect_theme')
    
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser))
      setToken(savedToken)
    }
    
    if (savedTheme === 'dark') {
      setDarkMode(true)
    }
    setInitialized(true)
  }, [])

  useEffect(() => {
    if (!user) return;
    
    const interval = setInterval(() => {
      setTrail(prev => {
        const nextType = prev.type === 'dog' ? 'cat' : 'dog';
        const useTop = Math.random() > 0.5;
        const useLeft = Math.random() > 0.5;
        
        const topVal = useTop ? `${Math.floor(Math.random() * 35) + 5}%` : undefined;
        const bottomVal = !useTop ? `${Math.floor(Math.random() * 35) + 5}%` : undefined;
        const leftVal = useLeft ? `${Math.floor(Math.random() * 40) + 5}%` : undefined;
        const rightVal = !useLeft ? `${Math.floor(Math.random() * 40) + 5}%` : undefined;
        
        const rotate = Math.floor(Math.random() * 360);
        const scale = (Math.random() * 0.3 + 0.95).toFixed(2);
        
        return {
          type: nextType,
          top: topVal,
          bottom: bottomVal,
          left: leftVal,
          right: rightVal,
          transform: `rotate(${rotate}deg) scale(${scale})`
        };
      });
    }, 5000);
    
    return () => clearInterval(interval);
  }, [user]);

  const handleAuthSuccess = (userData: any, userToken: string) => {
    setUser(userData)
    setToken(userToken)
    localStorage.setItem('petconnect_user', JSON.stringify(userData))
    localStorage.setItem('petconnect_token', userToken)
  }

  const handleLogout = () => {
    setShowLogoutConfirm(true)
  }

  const confirmLogout = () => {
    setUser(null)
    setToken('')
    localStorage.removeItem('petconnect_user')
    localStorage.removeItem('petconnect_token')
    setShowLogoutConfirm(false)
  }

  const toggleTheme = () => {
    const nextTheme = !darkMode
    setDarkMode(nextTheme)
    localStorage.setItem('petconnect_theme', nextTheme ? 'dark' : 'light')
  }

  if (!initialized) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-[#070b09]' : 'bg-[#f8faf9]'}`}>
        <div className={`absolute h-10 w-10 border-4 ${darkMode ? 'border-brand-500' : 'border-brand-600'} border-t-transparent rounded-full animate-spin`} />
      </div>
    )
  }

  return (
    <div className={`min-h-screen flex flex-col justify-between relative overflow-hidden font-sans pb-[env(safe-area-inset-bottom)] transition-colors duration-300 ${
      darkMode ? 'bg-[#070b09] text-slate-100' : 'bg-[#f8faf9] text-slate-800'
    }`}>
      {/* Background Glows */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className={`absolute top-[-10%] left-[-10%] h-[50%] w-[50%] rounded-full blur-[100px] transition-colors duration-300 ${
          darkMode ? 'bg-brand-700/10' : 'bg-brand-500/10'
        }`} />
        <div className={`absolute bottom-[-10%] right-[-10%] h-[50%] w-[50%] rounded-full blur-[100px] transition-colors duration-300 ${
          darkMode ? 'bg-emerald-500/10' : 'bg-emerald-400/8'
        }`} />
      </div>

      {/* Ilustrações e Elementos Decorativos de Pet no Fundo - APENAS APÓS LOGAR */}
      {user && (
        <div className="absolute inset-0 -z-5 overflow-hidden pointer-events-none select-none">
          {/* Cão Line-Art no canto esquerdo */}
          <div className="absolute left-[3%] top-[20%] w-[180px] h-[180px] md:w-[260px] md:h-[260px] opacity-[0.06] dark:opacity-[0.03] text-brand-500 animate-float-slow transition-all duration-300">
            <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
              <path d="M16 44C20 44 22 40 24 34C25 31 24 24 28 20C30 18 34 18 36 21C38 24 37 32 40 35C43 38 46 38 48 44M16 44H48M16 44C14 44 12 40 12 36C12 32 14 30 18 30M48 44C50 44 52 41 52 38C52 35 50 32 46 32M28 20C27 18 26 12 29 8C31 5 35 7 35 11M36 21C38 18 41 12 39 8C37 5 34 7 34 11M29 8H34" />
              <circle cx="31.5" cy="14" r="1" fill="currentColor" />
            </svg>
          </div>

          {/* Gato Line-Art no canto direito */}
          <div className="absolute right-[3%] bottom-[15%] w-[180px] h-[180px] md:w-[260px] md:h-[260px] opacity-[0.06] dark:opacity-[0.03] text-emerald-500 animate-float-delayed transition-all duration-300">
            <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
              <path d="M20 46C20 40 23 32 28 28C29.5 26.5 31 21 29 17C28 15 29 11 31 10C33 9 35 11 34 13C33.5 14 34.5 17 36 17C37.5 17 38.5 14 38 13C37 11 39 9 41 10C43 11 44 15 43 17C41 21 42.5 26.5 44 28C49 32 52 40 52 46M20 46H52M20 46C18 46 16 42 16 38C16 34 19 32 22 34M52 46C54 46 56 48 56 51C56 54 52 54 48 50C46 48 44 48 42 49" />
            </svg>
          </div>

          {/* Patinhas sutis flutuando no meio */}
          <div className="absolute left-[35%] top-[12%] w-7 h-7 opacity-[0.04] text-brand-500 animate-float-slow">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
              <path d="M12 14c-1.66 0-3 1.12-3 2.5s1.34 2.5 3 2.5 3-1.12 3-2.5-1.34-2.5-3-2.5z" />
              <circle cx="8" cy="11" r="1.5" />
              <circle cx="10.5" cy="8.5" r="1.5" />
              <circle cx="13.5" cy="8.5" r="1.5" />
              <circle cx="16" cy="11" r="1.5" />
            </svg>
          </div>
          <div className="absolute right-[30%] bottom-[8%] w-8 h-8 opacity-[0.04] text-emerald-500 animate-float-delayed">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
              <path d="M12 14c-1.66 0-3 1.12-3 2.5s1.34 2.5 3 2.5 3-1.12 3-2.5-1.34-2.5-3-2.5z" />
              <circle cx="8" cy="11" r="1.5" />
              <circle cx="10.5" cy="8.5" r="1.5" />
              <circle cx="13.5" cy="8.5" r="1.5" />
              <circle cx="16" cy="11" r="1.5" />
            </svg>
          </div>
        </div>
      )}

      {/* Top Navbar */}
      <header className={`backdrop-blur-md border-b py-3 md:py-4 px-4 md:px-6 sticky top-0 z-50 transition-colors duration-300 ${
        darkMode ? 'bg-slate-950/40 border-white/5' : 'bg-white/70 border-slate-100'
      }`}>
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 md:gap-3 min-w-0">
            <img 
              src="/logo.png" 
              alt="PetConnect" 
              className={`h-8 w-8 md:h-10 md:w-10 object-contain p-1 md:p-1.5 rounded-xl border transition-colors flex-shrink-0 ${
                darkMode ? 'bg-white/[0.04] border-white/10' : 'bg-white border-slate-100 shadow-sm'
              }`} 
            />
            <span className={`text-lg md:text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r flex-shrink-0 ${
              darkMode ? 'from-white via-emerald-100 to-brand-500' : 'from-slate-900 via-slate-800 to-brand-600'
            }`}>
              PetConnect
            </span>
          </div>
          <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition-all ${
                darkMode 
                  ? 'bg-white/[0.04] border-white/10 text-yellow-400 hover:bg-white/[0.08]' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            {user && (
              <button
                onClick={() => setIsSettingsOpen(true)}
                className={`text-[9px] md:text-[10px] font-bold px-2.5 md:px-3 py-1.5 rounded-full uppercase tracking-wider border transition-all hover:scale-105 active:scale-95 ${
                  darkMode 
                    ? 'bg-brand-500/10 border-brand-500/30 text-brand-500 hover:bg-brand-500/20' 
                    : 'bg-brand-50 border-brand-200 text-brand-700 shadow-sm hover:bg-brand-100'
                }`}
                title="Abrir Configurações"
              >
                {user.role === 'tutor' ? 'Tutor' : 'Passeador'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow flex items-center justify-center py-6 md:py-10 px-4 relative z-10">
        {!user ? (
          <Auth onAuthSuccess={handleAuthSuccess} darkMode={darkMode} />
        ) : user.role === 'tutor' ? (
          <TutorDashboard user={user} token={token} onLogout={handleLogout} darkMode={darkMode} onOpenSettings={() => setIsSettingsOpen(true)} />
        ) : (
          <WalkerDashboard user={user} token={token} onLogout={handleLogout} darkMode={darkMode} onOpenSettings={() => setIsSettingsOpen(true)} />
        )}
      </main>

      {user && (
        <SettingsSidebar 
          isOpen={isSettingsOpen} 
          onClose={() => setIsSettingsOpen(false)} 
          user={user} 
          token={token} 
          onUpdateUser={(updatedUser) => {
            setUser(updatedUser)
            localStorage.setItem('petconnect_user', JSON.stringify(updatedUser))
          }} 
          darkMode={darkMode} 
        />
      )}

      {/* Footer */}
      <footer className={`border-t py-4 md:py-5 text-center text-xs backdrop-blur-sm transition-colors duration-300 ${
        darkMode ? 'bg-slate-950/20 border-white/5 text-slate-500' : 'bg-white/40 border-slate-100 text-slate-400'
      }`}>
        PetConnect &copy; {new Date().getFullYear()} • MVP Passeadores de Cães
      </footer>
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className={`w-full max-w-sm backdrop-blur-xl rounded-3xl border shadow-2xl p-6 text-center transform transition-all duration-300 ${
            darkMode ? 'bg-slate-900/90 border-white/10 text-white' : 'bg-white/90 border-slate-200 text-slate-800'
          }`}>
            <img 
              src={processedPuppy || "/sad_puppy.png"} 
              alt="Cachorrinho Triste" 
              className="h-36 w-36 mx-auto object-contain mb-4" 
            />
            <h3 className="text-lg font-extrabold mb-1">Você vai embora?</h3>
            <p className={`text-xs mb-6 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Tem certeza que deseja sair da sua conta no PetConnect?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                  darkMode ? 'border-white/10 text-slate-300 bg-white/[0.02] hover:bg-white/[0.06]' : 'border-slate-200 text-slate-500 bg-white hover:bg-slate-50'
                }`}
              >
                Ficar
              </button>
              <button
                onClick={confirmLogout}
                className="py-2.5 rounded-xl text-xs font-bold bg-red-650 hover:bg-red-750 text-white shadow-md hover:shadow-lg transition-all"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
