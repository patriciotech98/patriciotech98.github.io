import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
export default function AdminLogin(){
  const [email,setEmail]=useState('admin@tallerpc.com')
  const [password,setPassword]=useState('changeme')
  const nav=useNavigate()
  async function submit(e){
    e.preventDefault()
    const res = await fetch(import.meta.env.VITE_API_URL + '/api/auth/login', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email,password})})
    if(res.ok){ const data = await res.json(); localStorage.setItem('token', data.token); nav('/admin') } else alert('Credenciales inválidas')
  }
  return (<div className='p-6 max-w-md mx-auto'><h2 className='text-2xl font-bold mb-4'>Admin Login</h2><form onSubmit={submit} className='space-y-3'><input value={email} onChange={e=>setEmail(e.target.value)} className='w-full p-2 border' /><input type='password' value={password} onChange={e=>setPassword(e.target.value)} className='w-full p-2 border' /><button className='bg-blue-700 text-white px-4 py-2 rounded'>Entrar</button></form></div>)
}
