import React, {useState} from 'react';

export default function ChatPage(){
  const [q, setQ] = useState('');
  const [resp, setResp] = useState(null);
  const submit = async () => {
    const r = await fetch(`${process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000'}/chat-with-data`, {
      method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ query: q })
    });
    const j = await r.json();
    setResp(j);
  }
  return (
    <main style={{padding:24}}>
      <h2>Chat with Data (Scaffold)</h2>
      <textarea value={q} onChange={e=>setQ(e.target.value)} rows={4} cols={80}/>
      <br/>
      <button onClick={submit}>Ask</button>
      <pre>{JSON.stringify(resp, null, 2)}</pre>
    </main>
  )
}
