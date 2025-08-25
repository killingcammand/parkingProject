function badge(s){const m={available:'badge badge-green',occupied:'badge badge-red',reserved:'badge badge-yellow',maintenance:'badge badge-slate',disabled:'badge badge-slate'};return <span className={m[s]||'badge'}>{s[0].toUpperCase()+s.slice(1)}</span>}
export default function SlotCard({slot,onReserve,onDetails}){
  return (<div className='card p-5'>
    <div className='flex items-center justify-between'><div className='font-semibold'>{slot.id}</div><div>{badge(slot.status)}</div></div>
    <div className='text-xs text-slate-500 mt-2 flex items-center gap-2'><span>Zone {slot.zone}</span> • <span>{slot.level}</span> • <span className='capitalize'>{slot.type}</span></div>
    <div className='mt-4 flex gap-2'>
      <button disabled={slot.status!=='available'} onClick={()=>onReserve?.(slot)} className='px-3 py-2 rounded-lg bg-blue-600 text-white disabled:opacity-50'>Reserve</button>
      <button onClick={()=>onDetails?.(slot)} className='px-3 py-2 rounded-lg border'>Details</button>
    </div>
  </div>)
}