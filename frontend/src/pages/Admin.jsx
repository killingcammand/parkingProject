import { useEffect, useState } from 'react'; import { api } from '../api'; import { useLive } from '../components/useLive.js'
export default function Admin(){
  const { slots } = useLive(); const [tab,setTab]=useState('slots'); const [reservations,setReservations]=useState([]);
  const [form,setForm]=useState({label:'',zone:'A',level:'Ground',type:'car',sensorId:''});
  useEffect(()=>{ if(tab==='reservations') api.get('/api/reservations').then(v=>setReservations(v.data.reservations)) },[tab])
  async function addSlot(e){ e.preventDefault(); await api.post('/api/slots',form); setForm({label:'',zone:'A',level:'Ground',type:'car',sensorId:''}); }
  async function setStatus(id,status){ await api.patch('/api/slots/'+id,{status}); }
  async function cancelReservation(id){ await api.delete('/api/reservations/'+id); const r=await api.get('/api/reservations'); setReservations(r.data.reservations); }
  return (<div><h2 className='text-4xl font-bold'>Admin Panel</h2><p className='text-slate-500 mb-6'>Manage slots & reservations</p>
    <div className='flex gap-2 mb-4'><button onClick={()=>setTab('slots')} className={`px-3 py-1.5 rounded-lg border ${tab==='slots'?'bg-blue-600 text-white border-blue-600':''}`}>Slots</button>
    <button onClick={()=>setTab('reservations')} className={`px-3 py-1.5 rounded-lg border ${tab==='reservations'?'bg-blue-600 text-white border-blue-600':''}`}>Reservations</button></div>
    {tab==='slots' && (<div className='space-y-6'><form onSubmit={addSlot} className='card p-5 grid grid-cols-5 gap-3 items-end'>
      <div><div className='text-xs text-slate-500 mb-1'>Slot #</div><input value={form.label} onChange={e=>setForm({...form,label:e.target.value})} placeholder='101' className='px-3 py-2 rounded-lg border w-full'/></div>
      <div><div className='text-xs text-slate-500 mb-1'>Zone</div><select value={form.zone} onChange={e=>setForm({...form,zone:e.target.value})} className='px-3 py-2 rounded-lg border w-full'>{['A','B','C','D','E'].map(z=><option key={z}>{z}</option>)}</select></div>
      <div><div className='text-xs text-slate-500 mb-1'>Level</div><select value={form.level} onChange={e=>setForm({...form,level:e.target.value})} className='px-3 py-2 rounded-lg border w-full'>{['Basement','Ground','Level1','Level2','Level3'].map(l=><option key={l}>{l}</option>)}</select></div>
      <div><div className='text-xs text-slate-500 mb-1'>Type</div><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})} className='px-3 py-2 rounded-lg border w-full'>{['car','electric','bike'].map(t=><option key={t}>{t}</option>)}</select></div>
      <div><div className='text-xs text-slate-500 mb-1'>Sensor ID</div><input value={form.sensorId} onChange={e=>setForm({...form,sensorId:e.target.value})} placeholder='ESP-101' className='px-3 py-2 rounded-lg border w-full'/></div>
      <div className='col-span-5'><button className='px-4 py-2 rounded-lg bg-green-600 text-white'>Add Slot</button></div>
    </form>
    <div className='card p-0 overflow-hidden'><table className='w-full text-sm'><thead className='bg-slate-50 text-slate-600'><tr><th className='text-left px-4 py-2'>Slot ID</th><th className='text-left px-4 py-2'>Zone</th><th className='text-left px-4 py-2'>Level</th><th className='text-left px-4 py-2'>Type</th><th className='text-left px-4 py-2'>Status</th><th className='text-left px-4 py-2'>Sensor</th><th className='text-left px-4 py-2'>Actions</th></tr></thead><tbody>
      {slots.map(s=>(<tr key={s.id} className='border-t'><td className='px-4 py-2 font-medium'>{s.id}</td><td className='px-4 py-2'>Zone {s.zone}</td><td className='px-4 py-2'>{s.level}</td><td className='px-4 py-2 capitalize'>{s.type}</td><td className='px-4 py-2'><select defaultValue={s.status} onChange={e=>setStatus(s.id,e.target.value)} className='px-2 py-1 rounded border'>{['available','occupied','reserved','maintenance','disabled'].map(st=><option key={st}>{st}</option>)}</select></td><td className='px-4 py-2'>{s.sensor?.id||'-'}</td><td className='px-4 py-2'><button onClick={()=>alert(JSON.stringify(s,null,2))} className='px-3 py-1 rounded border'>Edit</button></td></tr>))}
    </tbody></table></div></div>)}
    {tab==='reservations' && (<div className='card p-5'>Load reservations from API...</div>)}
  </div>)
}