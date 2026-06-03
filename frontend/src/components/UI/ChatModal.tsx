import React, { useState, useEffect, useRef } from 'react'
import { X, Send, User as UserIcon } from 'lucide-react'
import PetAvatar from './PetAvatar'

interface Message {
  id: string
  content: string
  sender_id: string
  created_at: string
}

interface ChatModalProps {
  walkId: string
  walkTitle: string
  receiverId: string
  receiverName: string
  petPhoto?: string
  petName?: string
  currentUser: any
  darkMode: boolean
  token: string
  onClose: () => void
  incomingMessage: Message | null
}

export default function ChatModal({
  walkId,
  walkTitle,
  receiverId,
  receiverName,
  petPhoto,
  petName,
  currentUser,
  darkMode,
  token,
  onClose,
  incomingMessage
}: ChatModalProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputText, setInputText] = useState('')
  const [loading, setLoading] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/walks/${walkId}/messages`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        if (response.ok) {
          const data = await response.json()
          setMessages(data)
        }
      } catch (error) {
        console.error('Error fetching messages:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchMessages()
  }, [walkId, token])

  useEffect(() => {
    if (incomingMessage && incomingMessage.sender_id === receiverId) {
      setMessages(prev => [...prev, incomingMessage])
    }
  }, [incomingMessage, receiverId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim()) return

    const newMsg: Message = {
      id: Date.now().toString(),
      content: inputText.trim(),
      sender_id: currentUser.id,
      created_at: new Date().toISOString()
    }
    
    // Add locally for instant feedback
    setMessages(prev => [...prev, newMsg])
    setInputText('')

    try {
      await fetch(`${import.meta.env.VITE_API_URL}/walks/${walkId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          content: newMsg.content,
          receiver_id: receiverId
        })
      })
    } catch (error) {
      console.error('Error sending message:', error)
    }
  }

  const textPrimary = darkMode ? 'text-white' : 'text-slate-800'
  const textSecondary = darkMode ? 'text-slate-400' : 'text-slate-500'
  const bgGlass = darkMode ? 'bg-slate-900/90 border-white/10' : 'bg-white/90 border-slate-200'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className={`w-full max-w-md h-[600px] max-h-[90vh] flex flex-col backdrop-blur-xl rounded-3xl border shadow-2xl overflow-hidden transition-all duration-300 ${bgGlass}`}>
        
        {/* Header */}
        <div className={`p-4 border-b flex items-center justify-between ${darkMode ? 'border-white/10 bg-slate-800/50' : 'border-slate-100 bg-slate-50/50'}`}>
          <div className="flex items-center gap-3">
            <PetAvatar size="medium" name={petName || 'Pet'} photoBase64={petPhoto} darkMode={darkMode} className="h-10 w-10" />
            <div>
              <h3 className={`font-bold text-sm ${textPrimary}`}>{receiverName}</h3>
              <p className={`text-[10px] uppercase font-bold tracking-wider ${textSecondary}`}>{walkTitle}</p>
            </div>
          </div>
          <button onClick={onClose} className={`p-2 rounded-xl transition-colors ${darkMode ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-200 text-slate-500'}`}>
            <X size={20} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="flex justify-center items-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full opacity-50">
              <UserIcon size={40} className={`mb-2 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`} />
              <p className={`text-sm ${textSecondary}`}>Inicie a conversa!</p>
            </div>
          ) : (
            messages.map((msg, index) => {
              const isMine = msg.sender_id === currentUser.id
              return (
                <div key={msg.id || index} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                    isMine 
                      ? 'bg-gradient-to-br from-brand-500 to-brand-600 text-white rounded-br-none' 
                      : darkMode 
                        ? 'bg-slate-800 text-white border border-white/5 rounded-bl-none' 
                        : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
                  }`}>
                    <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                    <span className={`text-[9px] block text-right mt-1 opacity-60`}>
                      {new Date(msg.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className={`p-4 border-t ${darkMode ? 'border-white/10 bg-slate-800/50' : 'border-slate-100 bg-white'}`}>
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Digite sua mensagem..."
              className={`flex-1 px-4 py-3 rounded-2xl text-sm focus:outline-none transition-all ${
                darkMode ? 'bg-slate-950/50 border border-white/10 text-white focus:border-brand-500' : 'bg-slate-50 border border-slate-200 text-slate-800 focus:border-brand-500 focus:bg-white'
              }`}
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-3 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl disabled:opacity-50 disabled:hover:bg-brand-600 transition-colors shadow-md"
            >
              <Send size={18} className="translate-x-0.5" />
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
