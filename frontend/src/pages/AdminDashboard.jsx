import { Link } from 'react-router-dom'
export default function AdminDashboard(){
  return (<div className='p-6 max-w-4xl mx-auto'><h2 className='text-2xl font-bold mb-4'>Admin</h2><div className='grid grid-cols-1 md:grid-cols-3 gap-4'><Link to='/admin/tickets' className='p-3 border rounded text-center'>Tickets</Link><Link to='/admin/clients' className='p-3 border rounded text-center'>Clientes</Link><Link to='/admin/activity' className='p-3 border rounded text-center'>Activity</Link></div></div>)
}
