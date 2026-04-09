import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../utils/api";
import BadgeToast from "../components/BadgeToast";
import FillerHighlight from "../components/FillerHighlight";
import "./InterviewSession.css";

const ROLE_LABELS = {
  "software-engineer":"Software Engineer","full-stack":"Full Stack Developer",
  "frontend":"Frontend Developer","backend":"Backend Developer",
  "data-analyst":"Data Analyst","product-manager":"Product Manager",
  "product-designer":"Product Designer","devops":"DevOps Engineer",
  "cybersecurity":"Cybersecurity","hr-managerial":"HR / Managerial",
};
const getGrade = s => {
  if(s>=90)return{label:"A+",color:"#059669"};if(s>=80)return{label:"A",color:"#2563EB"};
  if(s>=70)return{label:"B+",color:"#0891B2"};if(s>=60)return{label:"B",color:"#D97706"};
  return{label:"C",color:"#DC2626"};
};
const fmt = s => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

export default function InterviewSession() {
  const { role } = useParams();
  const navigate = useNavigate();

  // User settings (loaded before interview starts)
  const [QUESTION_TIME, setQuestionTime] = useState(120);
  const [lang, setLang] = useState("en-US");
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  const [questions,  setQuestions]  = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [phase,      setPhase]      = useState("loading");
  const [liveText,   setLiveText]   = useState("");
  const [timeLeft,   setTimeLeft]   = useState(120);
  const [error,      setError]      = useState("");
  const [aggregate,  setAggregate]  = useState(null);
  const [newBadges,  setNewBadges]  = useState([]);
  const [showFiller, setShowFiller] = useState({});
  const [streak,     setStreak]     = useState(0);

  const answersRef     = useRef([]);
  const finalTextRef   = useRef("");
  const recognitionRef = useRef(null);
  const countdownRef   = useRef(null);
  const startTimeRef   = useRef(null);
  const autoStopRef    = useRef(false);

  // 1. Load user settings first
  useEffect(() => {
    API.get("/user/profile")
      .then(r => {
        const t = r.data.timerDuration || 120;
        const l = r.data.preferredLanguage || "en-US";
        setQuestionTime(t); setTimeLeft(t); setLang(l);
      })
      .catch(()=>{})
      .finally(()=>setSettingsLoaded(true));
  }, []);

  // 2. Load questions after settings loaded
  useEffect(() => {
    if (!settingsLoaded) return;
    API.get(`/questions/${role}?limit=20`)
      .then(res => {
        const qs = res.data||[];
        setQuestions(qs);
        setPhase(qs.length?"intro":"loading");
        if(!qs.length) setError("No questions found. Run the seed script first.");
      })
      .catch(()=>{ setError("Failed to load questions."); setPhase("loading"); });
  }, [role, settingsLoaded]);

  useEffect(()=>()=>{
    clearInterval(countdownRef.current);
    try{recognitionRef.current?.stop();}catch(_){}
  },[]);

  const stopRecording = useCallback((auto=false)=>{
    autoStopRef.current=auto;
    clearInterval(countdownRef.current);
    try{recognitionRef.current?.stop();}catch(_){}
    const duration = startTimeRef.current?Math.floor((Date.now()-startTimeRef.current)/1000):QUESTION_TIME;
    const q = questions[currentIdx];
    answersRef.current.push({
      questionId:q?._id||null, questionText:q?.questionText||`Q${currentIdx+1}`,
      transcript:finalTextRef.current.trim()||"", durationSeconds:duration,
    });
    const next = currentIdx+1;
    if(next>=questions.length){ submitAll(); }
    else{ setCurrentIdx(next); setPhase("ready"); finalTextRef.current=""; setLiveText(""); setTimeLeft(QUESTION_TIME); }
  },[currentIdx,questions,QUESTION_TIME]);

  const startRecording = ()=>{
    setError(""); finalTextRef.current=""; setLiveText(""); autoStopRef.current=false;
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){setError("Speech recognition requires Google Chrome.");return;}
    const rec=new SR(); rec.continuous=true; rec.interimResults=true; rec.lang=lang;
    rec.onresult=e=>{
      let interim="";
      for(let i=e.resultIndex;i<e.results.length;i++){
        const t=e.results[i][0].transcript;
        if(e.results[i].isFinal) finalTextRef.current+=t+" "; else interim+=t;
      }
      setLiveText(interim);
    };
    rec.onerror=e=>{ if(e.error==="no-speech")return; setError(`Mic error: ${e.error}.`); };
    rec.onend=()=>{ if(!autoStopRef.current&&phase==="recording") try{rec.start();}catch(_){} };
    recognitionRef.current=rec; rec.start(); startTimeRef.current=Date.now();
    setPhase("recording"); setTimeLeft(QUESTION_TIME);
    countdownRef.current=setInterval(()=>{
      setTimeLeft(prev=>{
        const next=prev-1;
        if(next<=0){clearInterval(countdownRef.current);stopRecording(true);return 0;}
        return next;
      });
    },1000);
  };

  const skipQuestion=()=>{
    clearInterval(countdownRef.current);
    try{recognitionRef.current?.stop();}catch(_){}
    autoStopRef.current=true;
    const q=questions[currentIdx];
    answersRef.current.push({questionId:q?._id||null,questionText:q?.questionText||`Q${currentIdx+1}`,transcript:"",durationSeconds:0});
    const next=currentIdx+1;
    if(next>=questions.length) submitAll();
    else{setCurrentIdx(next);setPhase("ready");finalTextRef.current="";setLiveText("");setTimeLeft(QUESTION_TIME);}
  };

  const submitAll=async()=>{
    setPhase("finished");
    try{
      const res=await API.post("/responses/bulk",{role,answers:answersRef.current});
      setAggregate(res.data.aggregate);
      setStreak(res.data.streak||0);
      if(res.data.newBadges?.length) setNewBadges(res.data.newBadges);
      setPhase("results");
    }catch(err){
      console.error(err);
      setAggregate(buildLocal(answersRef.current));
      setPhase("results");
      setError("Could not reach server — showing offline analysis.");
    }
  };

  const buildLocal=answers=>{
    const F=["um","uh","like","basically","you know","so","okay","actually","right","literally"];
    const pq=answers.map(a=>{
      const words=a.transcript.trim().split(/\s+/).filter(Boolean);
      const wc=words.length,lower=a.transcript.toLowerCase();
      const fc=F.reduce((n,f)=>n+((lower.match(new RegExp(`\\b${f}\\b`,"g"))||[]).length),0);
      const wpm=a.durationSeconds>0?Math.round((wc/a.durationSeconds)*60):0;
      let sc=100;if(wc<40)sc-=20;if(fc>5)sc-=fc*2;if(wpm<90||wpm>180)sc-=10;
      return{questionText:a.questionText,transcript:a.transcript,
        metrics:{score:Math.max(sc,30),wordCount:wc,fillerCount:fc,speakingSpeed:wpm,
          fluency:Math.max(0,Math.round(100-(fc/Math.max(wc,1))*200)),confidence:wpm>=90&&wpm<=180?72:52,relevanceScore:0,feedback:""}};
    });
    const avg=k=>Math.round(pq.reduce((s,r)=>s+(r.metrics[k]||0),0)/Math.max(pq.length,1));
    return{totalQuestions:pq.length,avgScore:avg("score"),avgFluency:avg("fluency"),
      avgConfidence:avg("confidence"),avgRelevance:avg("relevanceScore"),
      totalWords:pq.reduce((s,r)=>s+r.metrics.wordCount,0),
      totalFillers:pq.reduce((s,r)=>s+r.metrics.fillerCount,0),
      avgWPM:avg("speakingSpeed"),perQuestion:pq};
  };

  const ScoreCircle=({value,label,size=88,dark=false})=>{
    const r=size*0.39,circ=2*Math.PI*r,pct=Math.max(0,Math.min(100,value||0));
    const textColor=dark?"#0F2557":"white";
    const trackColor=dark?"rgba(15,37,87,0.08)":"rgba(255,255,255,0.15)";
    const strokeMap={Overall:"#60A5FA",Fluency:"#22D3EE",Confidence:"#34D399",Relevance:"#FCD34D"};
    const strokeMapDark={Overall:"#2563EB",Fluency:"#0891B2",Confidence:"#059669",Relevance:"#D97706"};
    const stroke=(dark?strokeMapDark:strokeMap)[label]||"#60A5FA";
    return(
      <div className="score-circle-wrap">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={trackColor} strokeWidth="5"/>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={stroke} strokeWidth="5"
            strokeDasharray={circ} strokeDashoffset={circ*(1-pct/100)}
            strokeLinecap="round" transform={`rotate(-90 ${size/2} ${size/2})`}/>
          <text x={size/2} y={size/2+5} textAnchor="middle" fill={textColor} fontSize={size*0.17} fontWeight="800">{pct}</text>
        </svg>
        <span className={dark?"sc-label-dark":"sc-label"}>{label}</span>
      </div>
    );
  };

  const timerColor=timeLeft>60?"#059669":timeLeft>30?"#D97706":"#DC2626";
  const progressPct=questions.length>0?Math.round((currentIdx/questions.length)*100):0;
  const currentQ=questions[currentIdx];

  // ── LOADING ──
  if(phase==="loading") return(
    <div className="interview-page">
      <BadgeToast badges={newBadges} onDone={()=>setNewBadges([])}/>
      <div className="center-state">
        {error?<><p className="err-text">{error}</p><button className="btn-ghost" onClick={()=>navigate("/dashboard")}>← Dashboard</button></>
              :<><div className="spinner"/><p>Loading questions…</p></>}
      </div>
    </div>
  );

  // ── INTRO ──
  if(phase==="intro") return(
    <div className="interview-page">
      <div className="ib-body" style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:"100vh"}}>
        <div className="intro-wrap">
          <div className="intro-role-pill">{ROLE_LABELS[role]||role}</div>
          <h1 className="intro-heading">Ready to start?</h1>
          <div className="intro-rules">
            {[
              ["📋",`${questions.length} questions in this session`],
              ["⏱️",`${QUESTION_TIME/60 % 1 === 0 ? QUESTION_TIME/60+"min" : QUESTION_TIME+"s"} per question (auto-advances)`],
              ["🌐",`Language: ${lang}`],
              ["🔇","No feedback mid-session — stay focused"],
              ["📊","Full AI analysis shown after the last question"],
            ].map(([icon,text])=>(
              <div className="rule-row" key={text}><span>{icon}</span><span>{text}</span></div>
            ))}
          </div>
          <button className="begin-btn" onClick={()=>setPhase("ready")}>Begin Interview →</button>
          <button className="back-link-btn" onClick={()=>navigate("/dashboard")}>← Go back</button>
        </div>
      </div>
    </div>
  );

  // ── ANALYSING ──
  if(phase==="finished") return(
    <div className="interview-page">
      <div className="center-state">
        <div className="spinner"/>
        <p style={{fontFamily:"var(--font-head)",fontWeight:700,color:"var(--navy)",fontSize:"1.05rem"}}>Analysing your interview…</p>
        <p style={{fontSize:"0.82rem",color:"var(--text-muted)"}}>Calculating fluency, confidence & relevance</p>
      </div>
    </div>
  );

  // ── RESULTS ──
  if(phase==="results" && aggregate){
    const grade=getGrade(aggregate.avgScore);
    return(
      <div className="interview-page">
        <BadgeToast badges={newBadges} onDone={()=>setNewBadges([])}/>
        <div className="res-topbar">{ROLE_LABELS[role]||role} — Interview Results</div>
        <div className="res-body">
          {error&&<div className="warn-strip">⚠️ {error}</div>}

          {/* Streak banner */}
          {streak>0&&(
            <div className="streak-banner">
              🔥 <strong>{streak}-day streak!</strong> Keep it up — practice again tomorrow.
            </div>
          )}

          <div className="res-hero">
            <div className="rh-left">
              <div className="rh-party">🎉</div>
              <h1 className="rh-title">Interview Complete!</h1>
              <p className="rh-sub">You answered <strong>{aggregate.totalQuestions}</strong> questions for <strong>{ROLE_LABELS[role]||role}</strong>.</p>
              <div className="rh-grade" style={{color:grade.color,borderColor:grade.color}}>{grade.label}</div>
            </div>
            <div className="rh-right">
              <ScoreCircle value={aggregate.avgScore}      label="Overall"/>
              <ScoreCircle value={aggregate.avgFluency}    label="Fluency"/>
              <ScoreCircle value={aggregate.avgConfidence} label="Confidence"/>
              <ScoreCircle value={aggregate.avgRelevance}  label="Relevance"/>
            </div>
          </div>

          <div className="res-stats">
            {[["💬","Total Words",aggregate.totalWords],["⚡","Avg WPM",aggregate.avgWPM],
              ["🔇","Total Fillers",aggregate.totalFillers],["📋","Questions",aggregate.totalQuestions]].map(([icon,label,value])=>(
              <div key={label} className="rs-card">
                <div className="rs-icon">{icon}</div>
                <div className="rs-value">{value}</div>
                <div className="rs-label">{label}</div>
              </div>
            ))}
          </div>

          <div>
            <h2 className="breakdown-hd" style={{marginBottom:"1rem"}}>Question-by-question breakdown</h2>
            <div className="bk-list">
              {aggregate.perQuestion.map((item,i)=>{
                const m=item.metrics; const qg=getGrade(m.score);
                const fKey=`q${i}`;
                return(
                  <div key={i} className="bk-card">
                    <div className="bk-header">
                      <div className="bk-left">
                        <span className="bk-qnum">Q{i+1}</span>
                        <p className="bk-qtext">{item.questionText}</p>
                      </div>
                      <span className="bk-grade" style={{color:qg.color,borderColor:qg.color}}>{qg.label}</span>
                    </div>
                    <div className="bk-scores">
                      {[["Score",m.score,"#2563EB"],["Fluency",m.fluency,"#0891B2"],
                        ["Confid.",m.confidence,"#059669"],["Relev.",m.relevanceScore??0,"#D97706"],
                        ["Words",m.wordCount,"#6B7280"],["Fillers",m.fillerCount,"#6B7280"],["WPM",m.speakingSpeed,"#6B7280"]].map(([l,v,c])=>(
                        <div key={l} className="bk-score-box">
                          <span style={{color:c}}>{v}</span><label>{l}</label>
                        </div>
                      ))}
                    </div>
                    {m.feedback&&<div className="bk-feedback">💬 {m.feedback}</div>}
                    {item.transcript&&item.transcript!=="[No answer given]"?(
                      <details className="bk-transcript">
                        <summary>
                          Your answer
                          <button className="bk-filler-btn"
                            onClick={e=>{e.preventDefault();setShowFiller(p=>({...p,[fKey]:!p[fKey]}));}}
                          >
                            {showFiller[fKey]?"Plain text":"Highlight fillers"}
                          </button>
                        </summary>
                        <p>{showFiller[fKey]?<FillerHighlight text={item.transcript}/>:item.transcript}</p>
                      </details>
                    ):<p className="bk-skipped">— Skipped / no speech detected —</p>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="res-actions">
            <button className="btn-primary" onClick={()=>navigate("/InterviewResult")}>View full performance report →</button>
            <button className="btn-secondary" onClick={()=>navigate("/progress")}>Progress trends</button>
            <button className="btn-secondary" onClick={()=>navigate(`/interview/${role}`)}>Retry this role</button>
            <button className="btn-ghost" style={{justifyContent:"center"}} onClick={()=>navigate("/dashboard")}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  // ── MAIN (ready | recording) ──
  return(
    <div className="interview-page">
      <BadgeToast badges={newBadges} onDone={()=>setNewBadges([])}/>
      <div className="interview-topbar">
        <button className="ib-back" onClick={()=>{ if(window.confirm("Exit? Answers so far will be lost.")) navigate("/dashboard"); }}>← Exit</button>
        <div className="ib-center">
          <span className="ib-role">{ROLE_LABELS[role]||role}</span>
          <span className="ib-counter">Q{currentIdx+1} / {questions.length}</span>
        </div>
        <div className={`ib-timer ${timeLeft<=15&&phase==="recording"?"pulse":""}`}
          style={{color:phase==="recording"?timerColor:"var(--text-muted)"}}>
          {phase==="recording"?fmt(timeLeft):fmt(QUESTION_TIME)}
        </div>
      </div>

      <div className="progress-track"><div className="progress-fill" style={{width:`${progressPct}%`}}/></div>

      <div className="ib-body">
        {error&&<div className="err-banner">{error}<button onClick={()=>setError("")}>✕</button></div>}

        {currentQ&&(
          <div className="question-card">
            <div className="q-meta">
              <span className="q-num-badge">Question {currentIdx+1} of {questions.length}</span>
              {currentQ.difficulty&&<span className={`q-diff diff-${currentQ.difficulty}`}>{currentQ.difficulty}</span>}
            </div>
            <p className="q-text">{currentQ.questionText}</p>
          </div>
        )}

        {phase==="ready"&&(
          <div className="controls-wrap">
            <div className="timer-static">
              <svg width="96" height="96" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r="40" fill="none" stroke="var(--border)" strokeWidth="6"/>
                <circle cx="48" cy="48" r="40" fill="none" stroke="var(--blue)" strokeWidth="6"
                  strokeDasharray={`${2*Math.PI*40}`} strokeLinecap="round" transform="rotate(-90 48 48)"/>
                <text x="48" y="53" textAnchor="middle" fill="var(--navy)" fontSize="17" fontWeight="800">{fmt(QUESTION_TIME)}</text>
              </svg>
              <p>{QUESTION_TIME/60 % 1===0?QUESTION_TIME/60+"min":QUESTION_TIME+"s"} to answer · {lang}</p>
            </div>
            <button className="start-btn" onClick={startRecording} disabled={!currentQ}>🎙️ Start Answering</button>
            <button className="skip-link" onClick={skipQuestion}>Skip this question</button>
            <p className="ctrl-hint">Press the button, then speak. Timer auto-advances when it hits 0.</p>
          </div>
        )}

        {phase==="recording"&&(
          <div className="controls-wrap">
            <div className="countdown-ring">
              <svg width="124" height="124" viewBox="0 0 124 124">
                <circle cx="62" cy="62" r="52" fill="none" stroke="var(--border)" strokeWidth="7"/>
                <circle cx="62" cy="62" r="52" fill="none" stroke={timerColor} strokeWidth="7"
                  strokeDasharray={`${2*Math.PI*52}`}
                  strokeDashoffset={`${2*Math.PI*52*(1-timeLeft/QUESTION_TIME)}`}
                  strokeLinecap="round" transform="rotate(-90 62 62)"
                  style={{transition:"stroke-dashoffset 1s linear,stroke 0.4s"}}/>
                <text x="62" y="57" textAnchor="middle" fill="var(--navy)" fontSize="22" fontWeight="800">{fmt(timeLeft)}</text>
                <text x="62" y="75" textAnchor="middle" fill="var(--text-muted)" fontSize="10">remaining</text>
              </svg>
              <div className="rec-indicator"><span className="rec-dot"/><span>Recording</span></div>
            </div>
            <div className="live-box">
              <p className="live-text">
                {finalTextRef.current}
                {liveText&&<span className="interim"> {liveText}</span>}
                {!finalTextRef.current&&!liveText&&<span className="hint-text">Listening… start speaking</span>}
              </p>
            </div>
            <button className="stop-btn" onClick={()=>stopRecording(false)}>⏹ Done — Next Question</button>
          </div>
        )}
      </div>
    </div>
  );
}