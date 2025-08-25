import { Routes, Route, NavLink } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Map from './pages/Map.jsx'
import Analytics from './pages/Analytics.jsx'
import Admin from './pages/Admin.jsx'
export default function App(){
  return (<div className='min-h-screen flex'>
    <aside className='w-64 bg-white border-r p-4'>
      <div className='flex items-center gap-2 mb-6'><div className='w-8 h-8 rounded-xl bg-blue-600'></div><div><h1 className='font-semibold'>SmartPark</h1><div className='text-xs text-green-600'>● Connected</div></div></div>
      <nav className='space-y-1 text-sm'>
        <NavLink className={({isActive})=>`block px-3 py-2 rounded-lg ${isActive?'bg-blue-50 text-blue-700':'hover:bg-slate-50'}`} to='/'>Live Dashboard</NavLink>
        <NavLink className={({isActive})=>`block px-3 py-2 rounded-lg ${isActive?'bg-blue-50 text-blue-700':'hover:bg-slate-50'}`} to='/map'>Campus Map</NavLink>
        <NavLink className={({isActive})=>`block px-3 py-2 rounded-lg ${isActive?'bg-blue-50 text-blue-700':'hover:bg-slate-50'}`} to='/analytics'>Analytics</NavLink>
        <NavLink className={({isActive})=>`block px-3 py-2 rounded-lg ${isActive?'bg-blue-50 text-blue-700':'hover:bg-slate-50'}`} to='/admin'>Admin Panel</NavLink>
      </nav>
    </aside>
    <main className='flex-1 p-8'>
      <Routes>
        <Route index element={<Dashboard/>} />
        <Route path='/map' element={<Map/>} />
        <Route path='/analytics' element={<Analytics/>} />
        <Route path='/admin' element={<Admin/>} />
      </Routes>
    </main>
  </div>)
}