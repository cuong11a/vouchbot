import { useState } from 'react'

export default function Home(){
  const [userId, setUserId] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const phrases = [
    'Friendly service!',
    'Trusted seller ✅',
    'Fast and reliable!',
    'Highly recommended!'
  ]

  async function handleSend(){
    if(!userId) return alert('Please enter a User ID')
    setLoading(true)
    setResult(null)
    const phrase = phrases[Math.floor(Math.random()*phrases.length)]
    try{
      const r = await fetch('/api/vouch',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ userId, phrase })
      })
      const data = await r.json()
      setResult(data)
    }catch(e){
      setResult({ error: e.message })
    }finally{ setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md bg-[#36393f] p-6 rounded-2xl shadow-lg text-white">
        <h1 className="text-2xl font-bold mb-4">Auto Vouch System</h1>
        <input className="w-full p-2 rounded mb-3 text-black" placeholder="Discord User ID" value={userId} onChange={e=>setUserId(e.target.value)} />
        <button onClick={handleSend} disabled={loading} className="w-full bg-indigo-500 p-2 rounded">
          {loading ? 'Sending...' : 'Send Vouch'}
        </button>

        {result && (
          <pre className="mt-4 bg-gray-100 text-black p-3 rounded">{JSON.stringify(result,null,2)}</pre>
        )}

        <p className="mt-3 text-sm text-gray-300">Bot must be in the target server and channel must be set in ENV.</p>
      </div>
    </div>
  )
}