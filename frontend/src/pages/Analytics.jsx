import { useEffect, useState } from 'react'; import { api } from '../api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts'
export default function Analytics(){
  const [data,setData]=useState(null); useEffect(()=>{ api.get('/api/analytics').then(r=>setData(r.data)) },[]); if(!data) return <div>Loading...</div>;
  return (<div><h2 className='text-4xl font-bold'>Parking Analytics</h2><p className='text-slate-500 mb-6'>Usage & trends</p>
    <div className='grid grid-cols-4 gap-4'><div className='card p-5'><div className='text-slate-500 text-sm'>Total Capacity</div><div className='text-3xl font-semibold'>{data.capacity}</div></div>
    <div className='card p-5'><div className='text-slate-500 text-sm'>Current Occupancy</div><div className='text-3xl font-semibold'>{data.summary.occupancyRate}%</div></div>
    <div className='card p-5'><div className='text-slate-500 text-sm'>Available Now</div><div className='text-3xl font-semibold'>{data.summary.available}</div></div>
    <div className='card p-5'><div className='text-slate-500 text-sm'>Active Reservations</div><div className='text-3xl font-semibold'>2</div></div></div>
    <div className='grid grid-cols-2 gap-6 mt-6'><div className='card p-5'><div className='font-semibold mb-3'>Zone Occupancy Rates</div><div className='h-72'>
      <ResponsiveContainer width='100%' height='100%'><BarChart data={data.zoneCounts}><CartesianGrid strokeDasharray='3 3'/><XAxis dataKey='zone'/><YAxis/><Tooltip/><Bar dataKey='occupied'/><Bar dataKey='available'/><Bar dataKey='reserved'/></BarChart></ResponsiveContainer>
    </div></div><div className='card p-5'><div className='font-semibold mb-3'>Hourly Usage Pattern</div><div className='h-72'><ResponsiveContainer width='100%' height='100%'><LineChart data={data.hourly}><CartesianGrid strokeDasharray='3 3'/><XAxis dataKey='hour'/><YAxis/><Tooltip/><Line type='monotone' dataKey='occupancy'/></LineChart></ResponsiveContainer></div></div></div></div>)
}