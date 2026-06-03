import React, { useState } from 'react'

interface SmoothImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string
  alt: string
  className?: string
}

export default function SmoothImage({ src, alt, className = '', ...props }: SmoothImageProps) {
  const [loaded, setLoaded] = useState(false)

  return (
    <img
      src={src}
      alt={alt}
      onLoad={() => setLoaded(true)}
      className={`${className} transition-all duration-700 ease-out ${
        loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
      }`}
      {...props}
    />
  )
}
