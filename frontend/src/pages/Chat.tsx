import { useState, useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Send, Loader2 } from 'lucide-react'
import { chatApi } from '../api/chat'
import { useAuthStore } from '../store/authStore'
import { Message } from '../types'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function Chat() {
  const { user, token } = useAuthStore()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [connected, setConnected] = useState(false)
  const [room] = useState('general')
  const wsRef = useRef<WebSocket | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  const { data: history = [] } = useQuery({
    queryKey: ['chat-history', room],
    queryFn: () => chatApi.history(room, 50),
  })

  useEffect(() => {
    setMessages(history)
  }, [history])

  useEffect(() => {
    if (!token) return
    const wsUrl = `ws://localhost:8000/api/chat/ws/${room}?token=${token}`
    const ws = new WebSocket(wsUrl)
    wsRef.current = ws

    ws.onopen = () => setConnected(true)
    ws.onclose = () => setConnected(false)
    ws.onmessage = (event) => {
      const msg: Message = JSON.parse(event.data)
      setMessages((prev) => {
        if (prev.find((m) => m.id === msg.id)) return prev
        return [...prev, msg]
      })
    }

    return () => { ws.close() }
  }, [token, room])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = () => {
    const content = input.trim()
    if (!content || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return
    wsRef.current.send(JSON.stringify({ content }))
    setInput('')
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] lg:h-[calc(100vh-80px)] max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 bg-white rounded-t-2xl border border-gray-100 shadow-sm">
        <div>
          <h1 className="font-bold text-gray-800">Chat de l'équipe</h1>
          <p className="text-xs text-gray-400">Salon #{room}</p>
        </div>
        <div className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full ${connected ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
          {connected ? 'Connecté' : 'Déconnecté'}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-gray-50">
        {messages.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-2">💬</p>
            <p className="text-sm">Soyez le premier à écrire un message !</p>
          </div>
        )}
        {messages.map((msg, idx) => {
          const isMe = msg.user_id === user?.id
          const prevMsg = messages[idx - 1]
          const showSender = !prevMsg || prevMsg.user_id !== msg.user_id

          return (
            <div key={msg.id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
              {!isMe && showSender && (
                <div className="w-8 h-8 rounded-full bg-primary-200 flex items-center justify-center text-primary-700 text-xs font-bold flex-shrink-0 mt-1">
                  {msg.first_name?.[0] || msg.username?.[0] || '?'}
                </div>
              )}
              {!isMe && !showSender && <div className="w-8 flex-shrink-0" />}
              <div className={`max-w-[75%] ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                {showSender && !isMe && (
                  <span className="text-xs text-gray-400 px-1">
                    {msg.first_name ? `${msg.first_name} ${msg.last_name}` : msg.username}
                  </span>
                )}
                <div
                  className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed
                    ${isMe
                      ? 'bg-primary-600 text-white rounded-tr-sm'
                      : 'bg-white text-gray-800 border border-gray-100 shadow-sm rounded-tl-sm'}`}
                >
                  {msg.content}
                </div>
                <span className="text-xs text-gray-400 px-1">
                  {format(new Date(msg.created_at), 'HH:mm', { locale: fr })}
                </span>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 bg-white border border-gray-100 rounded-b-2xl shadow-sm">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Écrire un message... (Entrée pour envoyer)"
            rows={1}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 max-h-32"
            style={{ minHeight: 48 }}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || !connected}
            className="p-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-40 transition-colors flex-shrink-0"
          >
            <Send size={18} />
          </button>
        </div>
        {!connected && (
          <p className="text-xs text-orange-500 mt-1.5 text-center">
            Connexion au chat en cours...
          </p>
        )}
      </div>
    </div>
  )
}
