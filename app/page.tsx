"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Activity, ArrowUpRight, BarChart3, Bot, BriefcaseBusiness, Check, ChevronDown, CircleHelp, Clock3, FileText, Gauge, Layers3, Menu, MessageSquareText, Plus, Send, ShieldCheck, Sparkles, Target, Trash2, TrendingUp } from "lucide-react";\nimport { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ChatMessage, ConsultationResponse } from "@/lib/consultation";
import { readHistory, writeHistory, type HistoryEntry } from "@/lib/storage";

const starterPrompts = [
  "Хочу понять, почему бизнес перестал расти",
  "Нужен анализ финансов и расходов",
  "Хочу улучшить продажи и привлечение клиентов",
];

export default function Home() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState<ConsultationResponse | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => setHistory(readHistory()), []);
  useEffect(() => writeHistory(history), [history]);

  const activeTitle = useMemo(() => messages.find((m) => m.role === "user")?.content.slice(0, 48) || "Новый анализ", [messages]);

  function persist(nextMessages: ChatMessage[], nextResult?: ConsultationResponse, id = activeId ?? crypto.randomUUID()) {
    setActiveId(id);
    setMessages(nextMessages);
    setResult(nextResult);
    setHistory((previous) => {
      const entry: HistoryEntry = { id, title: nextMessages.find((m) => m.role === "user")?.content.slice(0, 48) || "Новый анализ", updatedAt: new Date().toISOString(), messages: nextMessages, result: nextResult };
      return [entry, ...previous.filter((item) => item.id !== id)].slice(0, 30);
    });
  }

  function newAnalysis() {
    setActiveId(null); setMessages([]); setResult(undefined); setDraft(""); setError(""); setMobileNav(false);
  }

  function openHistory(entry: HistoryEntry) {
    setActiveId(entry.id); setMessages(entry.messages); setResult(entry.result); setError(""); setMobileNav(false);
  }

  async function sendMessage(value = draft) {
    const content = value.trim();
    if (!content || loading) return;
    const next = [...messages, { role: "user" as const, content }];
    setDraft(""); setError(""); setMessages(next); setLoading(true);
    try {
      const response = await fetch("/api/consult", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next, locale: "ru" }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Ошибка запроса");
      const data = payload as ConsultationResponse;
      const completed = [...next, { role: "assistant" as const, content: data.reply }];
      setMessages(completed); setResult(data); persist(completed, data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Неизвестная ошибка");
      setMessages(next);
    } finally { setLoading(false); }
  }

  function removeHistory(id: string) {
    setHistory((items) => items.filter((item) => item.id !== id));
    if (activeId === id) newAnalysis();
  }

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Activity size={19}/></div><span>NEXORA</span><span className="brand-dot">.</span></div>
        <div className="workspace-label">WORKSPACE</div>
        <button className="new-analysis" onClick={newAnalysis}><Plus size={17}/> Новый анализ</button>
        <div className="nav-caption">ПЛАТФОРМА</div>
        <button className="nav-item active"><Layers3 size={17}/> AI Workspace <span className="nav-live"/></button>
        <button className="nav-item" onClick={() => document.getElementById("report")?.scrollIntoView({ behavior: "smooth" })}><BarChart3 size={17}/> Business intelligence</button>
        <button className="nav-item" onClick={() => document.getElementById("agents")?.scrollIntoView({ behavior: "smooth" })}><Bot size={17}/> AI Agents</button>
        <div className="nav-caption history-caption"><span>ИСТОРИЯ</span><span>{history.length}</span></div>
        <div className="history-list">
          {history.map((entry) => <div className={`history-entry ${activeId === entry.id ? "selected" : ""}`} key={entry.id}>
            <button onClick={() => openHistory(entry)}><MessageSquareText size={15}/><span>{entry.title}</span></button>
            <button className="history-delete" aria-label="Удалить из истории" onClick={() => removeHistory(entry.id)}><Trash2 size={13}/></button>
          </div>)}
          {!history.length && <p className="history-empty">Здесь появятся ваши анализы</p>}
        </div>
        <div className="sidebar-bottom"><div className="privacy-icon"><ShieldCheck size={16}/></div><div><strong>Ваше рабочее пространство</strong><span>История хранится в этом браузере</span></div></div>
      </aside>
      {mobileNav && <button className="mobile-scrim" aria-label="Закрыть меню" onClick={() => setMobileNav(false)} />}
      <section className="main-area">
        <header className="topbar"><button className="mobile-menu icon-button" aria-label="Открыть меню" onClick={() => setMobileNav(true)}><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> <b>AI Workspace</b></div><div className="topbar-right"><span className="system-status"><i/> SYSTEM ONLINE</span><button className="icon-button" aria-label="Справка"><CircleHelp size={18}/></button></div></header>
        <div className="content">
          <section className="welcome-row"><div><div className="eyebrow"><span/> BUSINESS INTELLIGENCE PLATFORM</div><h1>Ясность для бизнеса.<br/><em>Решения для роста.</em></h1><p className="welcome-copy">Расскажите, что происходит в вашем бизнесе. NEXORA разберётся в ситуации, задаст правильные вопросы и подготовит обоснованный план действий.</p></div><div className="welcome-orbit"><div className="orbit-ring ring-one"/><div className="orbit-ring ring-two"/><div className="orbit-core"><Activity size={27}/></div><span className="orbit-node node-a"/><span className="orbit-node node-b"/><span className="orbit-node node-c"/></div></section>
          <section className="workspace-grid">
            <div className="consult-card">
              <div className="card-topline"><div className="card-icon"><Sparkles size={18}/></div><div><strong>AI Business Consultant</strong><span>Ваш стратегический партнёр</span></div><span className="available-pill"><i/> READY</span></div>
              {messages.length === 0 ? <div className="empty-chat"><div className="assistant-avatar"><Bot size={22}/><span/></div><h2>С чего начнём?</h2><p>Опишите задачу своими словами. Не нужно заранее готовить все цифры — я уточню только то, что действительно необходимо для анализа.</p><div className="prompt-list">{starterPrompts.map((prompt) => <button key={prompt} onClick={() => sendMessage(prompt)}>{prompt}<ArrowUpRight size={15}/></button>)}</div></div> : <div className="conversation">
                {messages.map((message, index) => <div className={`message ${message.role}`} key={index}><div className="message-avatar">{message.role === "assistant" ? <Bot size={16}/> : "Вы"}</div><div className="message-body"><span>{message.role === "assistant" ? "NEXORA" : "ВЫ"}</span><p>{message.content}</p></div></div>)}
                {loading && <div className="message assistant"><div className="message-avatar"><Bot size={16}/></div><div className="message-body"><span>NEXORA</span><p className="thinking"><i/><i/><i/> Анализирую контекст...</p></div></div>}
                <div id="report"/>
                {result?.mode === "report" && result.report && <Report report={result.report}/>}
              </div>}
              {error && <div className="error-message" role="alert">{error}</div>}
              <form className="composer" onSubmit={(event: FormEvent) => { event.preventDefault(); sendMessage(); }}><textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder="Опишите ситуацию или ответьте на вопрос..." rows={2} aria-label="Сообщение для NEXORA"/><div className="composer-footer"><span><Sparkles size={13}/> NEXORA Intelligence</span><button type="submit" disabled={!draft.trim() || loading} aria-label="Отправить сообщение">{loading ? <span className="spinner"/> : <Send size={16}/>}</button></div></form>
              <p className="composer-note">NEXORA анализирует только предоставленные данные. Неизвестные показатели не подменяются предположениями.</p>
            </div>
            <aside className="right-column">
              <div className="insight-card"><div className="mini-card-head"><span>ANALYSIS PRINCIPLES</span><ShieldCheck size={17}/></div><h3>Достоверность<br/>прежде всего.</h3><p>Никаких выдуманных метрик. Каждый вывод опирается на данные или явно обозначается как гипотеза.</p><div className="principle-list"><div><Check size={14}/> Факты с указанием источника</div><div><Check size={14}/> Расчёты с прозрачной формулой</div><div><Check size={14}/> Честные ограничения анализа</div></div></div>
              <div className="agents-card" id="agents"><div className="mini-card-head"><span>NEXORA CORE</span><span className="core-status"><i/> STANDBY</span></div><h3>Специализированная<br/>экспертиза</h3><div className="agent-list">{[{icon:BriefcaseBusiness,name:"Business Analyst",desc:"Бизнес-диагностика"},{icon:TrendingUp,name:"Financial Analyst",desc:"Финансовая логика"},{icon:Target,name:"Market Researcher",desc:"Рынок и клиенты"},{icon:Gauge,name:"Operations Analyst",desc:"Операционная модель"},{icon:Sparkles,name:"Strategy Partner",desc:"Стратегия и рост"},{icon:FileText,name:"Report Generator",desc:"Структура отчёта"}].map(({icon:Icon,name,desc})=><div className="agent-row" key={name}><div><Icon size={15}/></div><span><b>{name}</b><small>{desc}</small></span><span className="agent-idle"/></div>)}</div></div>
              <div className="history-note"><Clock3 size={15}/><span><b>Локальная история</b><small>До 30 последних анализов в браузере</small></span><ChevronDown size={14}/></div>
            </aside>
          </section>
          {result?.mode === "questions" && result.missingData.length > 0 && <div className="missing-note"><CircleHelp size={16}/><div><b>Для более точного анализа нужны данные</b><span>{result.missingData.join(" · ")}</span></div></div>}
          <footer className="footer"><span>© 2026 NEXORA INTELLIGENCE</span><span>THE INTELLIGENCE BEHIND BUSINESS</span></footer>
        </div>
      </section>
    </main>
  );
}

function Report({ report }: { report: NonNullable<ConsultationResponse["report"]> }) {
  return <section className="report-panel"><div className="report-heading"><div><span className="eyebrow">BUSINESS DIAGNOSTIC REPORT</span><h2>{report.title}</h2></div><span className="report-badge"><Check size={13}/> EVIDENCE-LED</span></div><p className="report-summary">{report.executiveSummary}</p>
    <div className="report-section"><h3><BarChart3 size={16}/> Подтверждённые данные</h3>{report.facts.length ? <div className="fact-grid">{report.facts.map((fact,index)=><div className="fact-item" key={index}><span>{fact.label}</span><b>{fact.value}</b><small>{fact.source}</small></div>)}</div> : <p className="no-data">Подтверждённых числовых показателей пока нет. Графики не построены, чтобы не создавать ложную картину.</p>}</div>
    <div className="report-section"><h3><TrendingUp size={16}/> Динамика и графики</h3>{report.charts?.length ? report.charts.map((chart,index)=><div className="chart-card" key={index}><b>{chart.title}</b><p>{chart.description}</p><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><LineChart data={chart.points} margin={{top:8,right:12,left:0,bottom:4}}><CartesianGrid stroke="#263440" strokeDasharray="3 3"/><XAxis dataKey="label" tick={{fill:"#91a0af",fontSize:10}} axisLine={{stroke:"#344352"}} tickLine={false}/><YAxis tick={{fill:"#91a0af",fontSize:10}} axisLine={false} tickLine={false} width={42}/><Tooltip contentStyle={{background:"#101a24",border:"1px solid #344653",borderRadius:8,color:"#eaf1f7",fontSize:11}} formatter={(value)=>[String(value)+" "+chart.unit,"Значение"]}/><Line type="monotone" dataKey="value" stroke="#6ce5e8" strokeWidth={2} dot={{r:3,fill:"#6ce5e8"}} activeDot={{r:5}}/></LineChart></ResponsiveContainer></div><small className="chart-source">Источники точек: {chart.points.map((point)=>point.source).filter((source,index,array)=>array.indexOf(source)===index).join(" · ")}</small></div>) : <p className="no-data">Недостаточно подтверждённых точек для графиков. NEXORA не добавляет фиктивные значения.</p>}</div>\n    <div className="report-section"><h3><Activity size={16}/> Выводы и наблюдения</h3>{report.findings.map((finding,index)=><article className="finding" key={index}><div><b>{finding.title}</b><span className={`confidence ${finding.confidence}`}>Уверенность: {finding.confidence === "high" ? "высокая" : finding.confidence === "medium" ? "средняя" : "низкая"}</span></div><p>{finding.evidence}</p><small>Потенциальное влияние: {finding.impact}</small></article>)}</div>
    <div className="report-section"><h3><Target size={16}/> Рекомендации</h3>{report.recommendations.map((item,index)=><article className="recommendation" key={index}><div><span className={`priority ${item.priority}`}>{item.priority === "high" ? "ВЫСОКИЙ ПРИОРИТЕТ" : item.priority === "medium" ? "СРЕДНИЙ ПРИОРИТЕТ" : "НИЗКИЙ ПРИОРИТЕТ"}</span><b>{item.title}</b></div><p>{item.rationale}</p><ol>{item.steps.map((step,i)=><li key={i}>{step}</li>)}</ol></article>)}</div>
    {report.limitations.length > 0 && <div className="limitations"><ShieldCheck size={16}/><div><b>Ограничения анализа</b>{report.limitations.map((item,index)=><p key={index}>{item}</p>)}</div></div>}
  </section>;
}
