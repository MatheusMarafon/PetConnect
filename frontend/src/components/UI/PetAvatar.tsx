import React from 'react'
import SmoothImage from './SmoothImage'

interface PetAvatarProps {
  size: string
  name: string
  photoBase64?: string
  darkMode: boolean
  className?: string
}

export default function PetAvatar({ size, name, photoBase64, darkMode, className = '' }: PetAvatarProps) {
  const sizeColors: Record<string, string> = {
    small: 'border-green-500',
    medium: 'border-yellow-500',
    large: 'border-orange-500',
    giant: 'border-red-500'
  }

  const borderColor = sizeColors[size] || 'border-brand-500'

  return (
    <div className={`relative flex-shrink-0 rounded-full border-2 p-[2px] ${borderColor} overflow-hidden flex items-center justify-center ${darkMode ? 'bg-slate-800' : 'bg-slate-100'} ${className}`}>
      <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center bg-transparent">
        {photoBase64 ? (
          <SmoothImage src={photoBase64} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className={`font-bold text-lg ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {name.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
    </div>
  )
}
