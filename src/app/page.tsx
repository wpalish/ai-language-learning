"use client";
import { useState, useRef, useEffect } from "react";
const LANGUAGES = ["Spanish","French","German","Japanese","Chinese","Portuguese","Italian","Korean","Russian","Arabic"];
const LEVELS = ["beginner","intermediate","advanced"];
interface Msg { role: "user"|"assistant"; content: string; }
export default function Home() {
  const [lang, setLang] = useState("Spanish");
  const [level, setLevel] = useState("beginner");
  const [msgs, setMsgs] = useState<Msg[]>([{role:"assistant",content:"¡Hola! I'm your Spanish tutor. Let's practice! (Hello! What would you like to talk about today?)"}]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => { bottom.current?.scrollIntoView({behavior:"smooth"}); }, [msgs]);
  async function send() {
    if (!input.trim() || loading) return;
    const userMsg: Msg = {role:"user",content:input};
    setMsgs(m => [...m, userMsg]);
    setInput(""); setLoading(true);
    const res = await fetch("/api/chat", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:[...msgs,userMsg].map(m=>({role:m.role,content:m.content})),language:lang,level})});
    const reader = res.body?.getReader(); if (!reader) return;
    let text = "";
    setMsgs(m => [...m, {role:"assistant",content:""}]);
    while (true) {
      const {done,value} = await reader.read(); if (done) break;
      const chunk = new TextDecoder().decode(value);
      const lines = chunk.split("\n").filter(l=>l.startsWith("data:"));
      for (const line of lines) {
        try { const d = JSON.parse(line.slice(5)); if (d.type==="content_block_delta") text += d.delta?.text??""; } catch{}
      }
      setMsgs(m => [...m.slice(0,-1), {role:"assistant",content:text}]);
    }
    setLoading(false);
  }
  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      <header className="bg-gray-800 p-4 flex gap-4 items-center">
        <h1 className="font-bold text-lg">🌍 AI Language Tutor</h1>
        <select value={lang} onChange={e=>{setLang(e.target.value);setMsgs([{role:"assistant",content:`Let's practice ${e.target.value}! Say something.`}])}} className="bg-gray-700 rounded-lg px-3 py-1.5 text-sm">{LANGUAGES.map(l=><option key={l}>{l}</option>)}</select>
        <select value={level} onChange={e=>setLevel(e.target.value)} className="bg-gray-700 rounded-lg px-3 py-1.5 text-sm">{LEVELS.map(l=><option key={l}>{l}</option>)}</select>
      </header>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {msgs.map((m,i) => (
          <div key={i} className={`flex ${m.role==="user"?"justify-end":""}`}>
            <div className={`max-w-lg rounded-2xl px-4 py-3 ${m.role==="user"?"bg-indigo-600":"bg-gray-800"} whitespace-pre-wrap text-sm`}>{m.content}</div>
          </div>
        ))}
        {loading && <div className="flex"><div className="bg-gray-800 rounded-2xl px-4 py-3 text-gray-400 text-sm">Thinking...</div></div>}
        <div ref={bottom}/>
      </div>
      <div className="p-4 flex gap-2">
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder={`Type in ${lang} or English...`} className="flex-1 bg-gray-800 rounded-xl px-4 py-3 outline-none focus:ring-2 ring-indigo-500" />
        <button onClick={send} disabled={loading} className="bg-indigo-600 px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50">Send</button>
      </div>
    </div>
  );
}
