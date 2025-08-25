import MetricCard from '../components/MetricCard.jsx'
import SlotCard from '../components/SlotCard.jsx'
import { useLive } from '../components/useLive.js'
import { api } from '../api'
import { useMemo, useState } from 'react'
export default function Dashboard(){
  const { summary, slots } = useLive()
  const [filter, setFilter] = useState('All')
  const filtered = useMemo(()=>{
    if(filter==='All') return slots
    if(filter==='Available') return slots.filter(s=>s.status==='available')
    if(filter==='Occupied') return slots.filter(s=>s.status==='occupied')
    if(filter==='Reserved') return slots.filter(s=>s.status==='reserved')
    return slots
  },[slots,filter])
  async function reserve(slot){
    const start = new Date().toISOString(); const end = new Date(Date.now()+2*60*60*1000).toISOString();
    await api.post('/api/reservations',{slotId:slot.id,user:'demo@campus.edu',vehicle:'XX-0000',start,end})
  }
  return (<div>
    <h2 className='text-4xl font-bold mb-1'>Live Parking Dashboard</h2>
    <p className='text-slate-500'>Real-time monitoring of campus slots</p>
    {summary && <div className='grid grid-cols-4 gap-4 mt-4'>
      <MetricCard title='Available Slots' value={summary.available} sub={`${summary.total-summary.available} occupied/reserved`} />
      <MetricCard title='Occupied Slots' value={summary.occupied} />
      <MetricCard title='Occupancy Rate' value={`${summary.occupancyRate}%`} />
      <MetricCard title='Sensors Online' value={`${summary.sensorsOnline}/${summary.sensorsTotal}`} />
    </div>}
    <div className='flex items-center gap-2 mt-6'>
      {['All','Available','Occupied','Reserved'].map(k=><button key={k} onClick={()=>setFilter(k)} className={`px-3 py-1.5 rounded-lg border ${filter===k?'bg-blue-600 text-white border-blue-600':'hover:bg-slate-50'}`}>{k}</button>)}
    </div>
    <div className='mt-6 grid grid-cols-4 gap-4'>{filtered.map(s=><SlotCard key={s.id} slot={s} onReserve={reserve} onDetails={(slot)=>alert(JSON.stringify(slot,null,2))}/> )}</div>
  </div>)
}