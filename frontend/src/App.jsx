import { Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import Tickets from './pages/Tickets'
import Clients from './pages/Clients'
import Activity from './pages/Activity'

export default function App(){
  return (<div>
    <nav className='bg-blue-700 text-white p-4 flex justify-between'>
      <div className='font-bold ml-4'>Taller PC</div>
      <div className='mr-4 flex gap-4'>
        <Link to='/'>Inicio</Link>
        <Link to='/admin'>Admin</Link>
      </div>
    </nav>
    <Routes>
      <Route path='/' element={<Home/>} />
      <Route path='/admin/login' element={<AdminLogin/>} />
      <Route path='/admin' element={<AdminDashboard/>} />
      <Route path='/admin/tickets' element={<Tickets/>} />
      <Route path='/admin/clients' element={<Clients/>} />
      <Route path='/admin/activity' element={<Activity/>} />
    </Routes>
  </div>)
}
