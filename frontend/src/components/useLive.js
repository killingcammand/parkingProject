import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { API_URL, api } from '../api'
export function useLive(){
  const [summary, setSummary] = useState(null)
  const [slots, setSlots] = useState([])
  const socketRef = useRef(null)
  useEffect(()=>{
    let active = true
    api.get('/api/summary').then(r=>active&&setSummary(r.data))
    api.get('/api/slots').then(r=>active&&setSlots(r.data.slots))
    socketRef.current = io(API_URL, { transports: ['websocket'] })
    socketRef.current.on('summary', setSummary)
    socketRef.current.on('slots:init', data => setSlots(data))
    socketRef.current.on('slot:update', slot => setSlots(prev => prev.map(s => s.id===slot.id?slot:s)))
    return ()=>{ active=false; socketRef.current?.disconnect() }
  },[])
  return { summary, slots }
}