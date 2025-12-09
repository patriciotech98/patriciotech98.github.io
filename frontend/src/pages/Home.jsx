import { useState } from 'react'
export default function Home(){
  const [name,setName]=useState('')
  const [email,setEmail]=useState('')
  const [phone,setPhone]=useState('')
  const [subject,setSubject]=useState('')
  const [description,setDescription]=useState('')
  const [file,setFile]=useState(null)
  async function submit(e){
    e.preventDefault()
    const resClient = await fetch(import.meta.env.VITE_API_URL + '/api/clients',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,email,phone})})
    const client = await resClient.json()
    const form = new FormData()
    form.append('client_id', client.id)
    form.append('client_email', email)
    form.append('subject', subject)
    form.append('description', description)
    if(file) form.append('attachment', file)
    const res = await fetch(import.meta.env.VITE_API_URL + '/api/tickets',{method:'POST',body:form})
    if(res.ok){ alert('Ticket creado') }
    else alert('Error')
  }
  return (<div className='p-6 max-w-3xl mx-auto'><h1 className='text-2xl font-bold mb-4'>Abrir ticket</h1><form onSubmit={submit} className='space-y-3'><input required placeholder='Nombre' value={name} onChange={e=>setName(e.target.value)} className='w-full p-2 border' /><input required placeholder='Email' value={email} onChange={e=>setEmail(e.target.value)} className='w-full p-2 border' /><input placeholder='Teléfono' value={phone} onChange={e=>setPhone(e.target.value)} className='w-full p-2 border' /><input required placeholder='Asunto' value={subject} onChange={e=>setSubject(e.target.value)} className='w-full p-2 border' /><textarea required placeholder='Descripción' value={description} onChange={e=>setDescription(e.target.value)} className='w-full p-2 border' /><div><label>Adjunto</label><input type='file' onChange={e=>setFile(e.target.files[0])} /></div><button className='bg-blue-700 text-white px-4 py-2 rounded'>Enviar</button></form></div>)
}
