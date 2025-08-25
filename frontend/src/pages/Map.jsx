import { useLive } from '../components/useLive.js'
export default function Map(){
  const { slots } = useLive(); const zones=['A','B','C','D','E'];
  const counts = Object.fromEntries(zones.map(z=>[z,{a:0,o:0,r:0}]));
  for(const s of slots){ if(!counts[s.zone]) counts[s.zone]={a:0,o:0,r:0}; if(s.status==='available') counts[s.zone].a++; if(s.status==='occupied') counts[s.zone].o++; if(s.status==='reserved') counts[s.zone].r++; }
  return (<div><h2 className='text-4xl font-bold'>Campus Parking Map</h2><p className='text-slate-500 mb-6'>Real-time availability</p>
    <div className='grid grid-cols-5 gap-4'>{zones.map(z=>(<div key={z} className='card p-5'><div className='font-semibold mb-2'>Zone {z}</div><div className='text-sm'>Available: {counts[z]?.a||0}</div><div className='text-sm'>Occupied: {counts[z]?.o||0}</div><div className='text-sm'>Reserved: {counts[z]?.r||0}</div></div>))}</div>
  </div>)
}