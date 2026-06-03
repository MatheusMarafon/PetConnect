import React, { useState } from 'react'

interface FeedbackButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
}

export default function FeedbackButton({ children, onClick, className = '', ...props }: FeedbackButtonProps) {
  const [isAnimating, setIsAnimating] = useState(false)

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(50)
    }
    
    setIsAnimating(true)
    setTimeout(() => setIsAnimating(false), 200)

    if (onClick) onClick(e)
  }

  return (
    <button
      onClick={handleClick}
      className={`transition-transform duration-200 ${isAnimating ? 'scale-95' : 'scale-100'} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
