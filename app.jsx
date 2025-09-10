
const { useState, useEffect, useMemo } = React;
const load = (k,f)=>{try{const x=localStorage.getItem(k);return x?JSON.parse(x):f}catch{return f}};
const save = (k,v)=>localStorage.setItem(k, JSON.stringify(v));
const uid = ()=>Math.random().toString(36).slice(2,9);

function App(){
  const [players,setPlayers]=useState(()=>load("vd_players",[
    {id:uid(),name:"Iuri"},{id:uid(),name:"Rodrigo"},{id:uid(),name:"Hamilton"},{id:uid(),name:"Bomba"}
  ]));
  const [matches,setMatches]=useState(()=>load("vd_matches",[]));
  useEffect(()=>save("vd_players",players),[players]);
  useEffect(()=>save("vd_matches",matches),[matches]);

  const stats = useMemo(()=>{
    const m=new Map(players.map(p=>[p.id,{...p,wins:0,games:0}]));
    for(const g of matches){
      const A=[g.a1,g.a2].filter(Boolean), B=[g.b1,g.b2].filter(Boolean);
      [...A,...B].forEach(id=> m.has(id) && (m.get(id).games++));
      (g.winner==="A"?A:g.winner==="B"?B:[]).forEach(id=> m.has(id) && (m.get(id).wins++));
    }
    return [...m.values()].sort((x,y)=> y.wins-x.wins || x.name.localeCompare(y.name));
  },[players,matches]);

  const Title=({children})=><h1 className="text-2xl md:text-3xl font-bold tracking-tight">{children}</h1>;
  const Card=({children,className=""})=><div className={`rounded-2xl shadow-sm border p-4 brand-card ${className}`}>{children}</div>;
  const Btn=({children,onClick,type="button",className=""})=><button type={type} onClick={onClick} className={`px-4 py-2 rounded-xl border shadow-sm hover:shadow transition active:scale-[.98] ${className}`}>{children}</button>;

  function Header(){
    return (<div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <img src="./assets/logo.png" className="w-12 h-12 rounded-md border" alt="Escudo"/>
        <div><Title>Vôlei Rosa dos Ventos</Title><div className="text-sm text-gray-600">Rei da Praia — Controle de Vitórias</div></div>
      </div>
      <div className="flex gap-2">
        <Btn className="brand-btn" onClick={()=>document.getElementById('section-dashboard').scrollIntoView({behavior:'smooth'})}>Dashboard</Btn>
        <Btn onClick={()=>document.getElementById('section-backup').scrollIntoView({behavior:'smooth'})}>Backup</Btn>
      </div>
    </div>);
  }

  function AddPlayer(){
    const [name,setName]=React.useState("");
    return (<Card className="space-y-3">
      <h2 className="font-semibold">Adicionar jogador</h2>
      <div className="flex gap-2">
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Nome" className="flex-1 px-3 py-2 rounded-xl border"/>
        <Btn onClick={()=>{const n=name.trim();if(!n)return;setPlayers(p=>[...p,{id:uid(),name:n}]);setName("");}} className="brand-btn">Adicionar</Btn>
      </div>
    </Card>);
  }

  function Roster(){
    const [filter,setFilter]=useState("");
    const list=players.filter(p=>p.name.toLowerCase().includes(filter.toLowerCase()));
    return (<Card className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Lista de jogadores</h2>
        <input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Buscar..." className="px-3 py-2 rounded-xl border"/>
      </div>
      <div className="grid md:grid-cols-2 gap-2">
        {list.map(p=>(<div key={p.id} className="flex items-center justify-between border rounded-xl px-3 py-2">
          <span>{p.name}</span>
          <div className="flex gap-2">
            <Btn onClick={()=>{const novo=prompt("Renomear:",p.name); if(novo&&novo.trim()) setPlayers(a=>a.map(x=>x.id===p.id?{...x,name:novo.trim()}:x));}} className="text-sm">Renomear</Btn>
            <Btn onClick={()=>{if(confirm(`Remover ${p.name}?`)) setPlayers(a=>a.filter(x=>x.id!==p.id));}} className="text-sm">Remover</Btn>
          </div>
        </div>))}
      </div>
    </Card>);
  }

  function MatchForm(){
    const [date,setDate]=useState(()=>new Date().toISOString().slice(0,10));
    const [a1,setA1]=useState(""),[a2,setA2]=useState("");
    const [b1,setB1]=useState(""),[b2,setB2]=useState("");
    const [scoreA,setScoreA]=useState(""),[scoreB,setScoreB]=useState("");
    const [winner,setWinner]=useState("A");
    const reset=()=>{setA1("");setA2("");setB1("");setB2("");setScoreA("");setScoreB("");setWinner("A");};
    const Select=(p)=>(<select {...p} className="px-3 py-2 rounded-xl border w-full"><option value="">—</option>{players.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>);
    return (<Card className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="font-semibold">Registrar partida</h2>
        <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="px-3 py-2 rounded-xl border"/>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2"><div className="text-sm font-medium">Dupla A</div><Select value={a1} onChange={e=>setA1(e.target.value)}/><Select value={a2} onChange={e=>setA2(e.target.value)}/></div>
        <div className="space-y-2"><div className="text-sm font-medium">Dupla B</div><Select value={b1} onChange={e=>setB1(e.target.value)}/><Select value={b2} onChange={e=>setB2(e.target.value)}/></div>
      </div>
      <div className="grid grid-cols-3 gap-3 items-end max-w-md">
        <div><label className="text-sm font-medium">Placar A</label><input value={scoreA} onChange={e=>setScoreA(e.target.value)} className="w-full px-3 py-2 rounded-xl border" placeholder="21"/></div>
        <div><label className="text-sm font-medium">Placar B</label><input value={scoreB} onChange={e=>setScoreB(e.target.value)} className="w-full px-3 py-2 rounded-xl border" placeholder="18"/></div>
        <div><label className="text-sm font-medium">Vencedor</label><select value={winner} onChange={e=>setWinner(e.target.value)} className="w-full px-3 py-2 rounded-xl border"><option value="A">Dupla A</option><option value="B">Dupla B</option></select></div>
      </div>
      <div className="flex gap-2"><Btn className="brand-btn" onClick={()=>{if(!a1||!a2||!b1||!b2){alert("Selecione 4 jogadores.");return;} setMatches(m=>[{id:uid(),date,a1,a2,b1,b2,scoreA,scoreB,winner},...m]); reset();}}>Salvar partida</Btn><Btn onClick={reset}>Limpar</Btn></div>
    </Card>);
  }

  function MatchesTable(){
    const get=id=>players.find(p=>p.id===id)?.name||"—";
    const remove=id=>setMatches(m=>m.filter(x=>x.id!==id));
    return (<Card className="space-y-3">
      <div className="flex items-center justify-between"><h2 className="font-semibold">Partidas</h2><Btn onClick={()=>{if(confirm("Apagar TODAS as partidas?")) setMatches([])}} className="text-sm">Limpar tudo</Btn></div>
      <div className="overflow-auto"><table className="w-full text-sm">
        <thead><tr className="text-left"><th className="p-2">Data</th><th className="p-2">Dupla A</th><th className="p-2">Dupla B</th><th className="p-2">Placar</th><th className="p-2">Vencedor</th><th className="p-2">Ações</th></tr></thead>
        <tbody>
          {matches.map(m=>(<tr key={m.id} className="odd:bg-gray-50">
            <td className="p-2 whitespace-nowrap">{m.date}</td>
            <td className="p-2">{get(m.a1)} & {get(m.a2)}</td>
            <td className="p-2">{get(m.b1)} & {get(m.b2)}</td>
            <td className="p-2">{(m.scoreA||"—")} x {(m.scoreB||"—")}</td>
            <td className="p-2">{m.winner==="A"?"Dupla A":"Dupla B"}</td>
            <td className="p-2"><Btn className="text-sm" onClick={()=>remove(m.id)}>Excluir</Btn></td>
          </tr>))}
          {matches.length===0 && (<tr><td colSpan="6" className="p-6 text-center text-gray-500">Sem partidas ainda.</td></tr>)}
        </tbody>
      </table></div>
    </Card>);
  }

  function Ranking(){
    const totalWins=stats.reduce((a,b)=>a+b.wins,0);
    return (<Card className="space-y-3">
      <div className="flex items-center justify-between"><h2 className="font-semibold">Ranking (Vitórias individuais)</h2><div className="text-sm text-gray-600">{totalWins} vitórias registradas</div></div>
      <div className="overflow-auto"><table className="w-full text-sm">
        <thead><tr className="text-left"><th className="p-2">#</th><th className="p-2">Jogador</th><th className="p-2">Vitórias</th><th className="p-2">Jogos</th><th className="p-2">% Vitórias</th></tr></thead>
        <tbody>{stats.map((s,i)=>(<tr key={s.id} className="odd:bg-gray-50"><td className="p-2">{i+1}</td><td className="p-2">{s.name}</td><td className="p-2">{s.wins}</td><td className="p-2">{s.games}</td><td className="p-2">{s.games?Math.round((s.wins/s.games)*100)+'%':'—'}</td></tr>))}</tbody>
      </table></div>
    </Card>);
  }

  function BackupPanel(){
    return (<Card id="section-backup" className="space-y-3">
      <h2 className="font-semibold">Backup</h2>
      <div className="flex flex-wrap gap-2">
        <Btn onClick={()=>{const data={players,matches}; const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='volei_sabado_backup.json'; a.click();}} className="brand-btn">Exportar JSON</Btn>
        <label className="px-4 py-2 rounded-xl border cursor-pointer">Importar JSON
          <input type="file" accept="application/json" className="hidden" onChange={async(e)=>{const f=e.target.files?.[0]; if(!f) return; const t=await f.text(); try{const d=JSON.parse(t); if(d.players&&d.matches){ localStorage.setItem('vd_players',JSON.stringify(d.players)); localStorage.setItem('vd_matches',JSON.stringify(d.matches)); location.reload(); }}catch{ alert('Arquivo inválido'); }}}/>
        </label>
        <Btn onClick={()=>{ if(confirm('Zerar tudo?')){ localStorage.clear(); location.reload(); } }}>Zerar tudo</Btn>
      </div>
    </Card>);
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6" id="section-dashboard">
      <Header/>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <MatchForm/>
          <MatchesTable/>
        </div>
        <div className="space-y-6">
          <Ranking/>
          <AddPlayer/>
          <Roster/>
          <BackupPanel/>
        </div>
      </div>
      <footer className="text-center text-xs text-gray-500 pt-8">Dados salvos no seu navegador. Publique estes arquivos como site estático.</footer>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
