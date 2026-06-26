import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

// ═══════════════════════════════════════════
//  데이터 사전
// ═══════════════════════════════════════════
const 천간_데이터 = {
  甲:{오행:"木",음양:"양",번호:0}, 乙:{오행:"木",음양:"음",번호:1},
  丙:{오행:"火",음양:"양",번호:2}, 丁:{오행:"火",음양:"음",번호:3},
  戊:{오행:"土",음양:"양",번호:4}, 己:{오행:"土",음양:"음",번호:5},
  庚:{오행:"金",음양:"양",번호:6}, 辛:{오행:"金",음양:"음",번호:7},
  壬:{오행:"水",음양:"양",번호:8}, 癸:{오행:"水",음양:"음",번호:9},
};
const 지지_데이터 = {
  子:{오행:"水",음양:"양",번호:0,동물:"쥐",월:11},
  丑:{오행:"土",음양:"음",번호:1,동물:"소",월:12},
  寅:{오행:"木",음양:"양",번호:2,동물:"호랑이",월:1},
  卯:{오행:"木",음양:"음",번호:3,동물:"토끼",월:2},
  辰:{오행:"土",음양:"양",번호:4,동물:"용",월:3},
  巳:{오행:"火",음양:"음",번호:5,동물:"뱀",월:4},
  午:{오행:"火",음양:"양",번호:6,동물:"말",월:5},
  未:{오행:"土",음양:"음",번호:7,동물:"양",월:6},
  申:{오행:"金",음양:"양",번호:8,동물:"원숭이",월:7},
  酉:{오행:"金",음양:"음",번호:9,동물:"닭",월:8},
  戌:{오행:"土",음양:"양",번호:10,동물:"개",월:9},
  亥:{오행:"水",음양:"음",번호:11,동물:"돼지",월:10},
};
const 장간 = {
  子:["癸"],丑:["己","癸","辛"],寅:["甲","丙","戊"],卯:["乙"],
  辰:["戊","乙","癸"],巳:["丙","庚","戊"],午:["丁","己"],未:["己","丁","乙"],
  申:["庚","壬","戊"],酉:["辛"],戌:["戊","辛","丁"],亥:["壬","甲"],
};
const 천간_순서=["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"];
const 지지_순서=["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];

const 천간합_규칙=[
  {구성:["甲","己"],화오행:"土",이름:"甲己합"},
  {구성:["乙","庚"],화오행:"金",이름:"乙庚합"},
  {구성:["丙","辛"],화오행:"水",이름:"丙辛합"},
  {구성:["丁","壬"],화오행:"木",이름:"丁壬합"},
  {구성:["戊","癸"],화오행:"火",이름:"戊癸합"},
];
const 육합_규칙=[
  {구성:["子","丑"],화오행:"土",이름:"子丑합"},
  {구성:["寅","亥"],화오행:"木",이름:"寅亥합"},
  {구성:["卯","戌"],화오행:"火",이름:"卯戌합"},
  {구성:["辰","酉"],화오행:"金",이름:"辰酉합"},
  {구성:["巳","申"],화오행:"水",이름:"巳申합"},
  {구성:["午","未"],화오행:"土",이름:"午未합"},
];
const 삼합_규칙=[
  {구성:["寅","午","戌"],화오행:"火",이름:"寅午戌 삼합"},
  {구성:["申","子","辰"],화오행:"水",이름:"申子辰 삼합"},
  {구성:["亥","卯","未"],화오행:"木",이름:"亥卯未 삼합"},
  {구성:["巳","酉","丑"],화오행:"金",이름:"巳酉丑 삼합"},
];
const 충_규칙=[
  {구성:["子","午"],이름:"子午충"},{구성:["丑","未"],이름:"丑未충"},
  {구성:["寅","申"],이름:"寅申충"},{구성:["卯","酉"],이름:"卯酉충"},
  {구성:["辰","戌"],이름:"辰戌충"},{구성:["巳","亥"],이름:"巳亥충"},
];
const 형_규칙=[
  {구성:["寅","巳","申"],이름:"寅巳申 삼형"},
  {구성:["丑","戌","未"],이름:"丑戌未 삼형"},
  {구성:["子","卯"],이름:"子卯 형"},
];

const 십신_테이블={
  木:{木:["비견","겁재"],火:["식신","상관"],土:["편재","정재"],金:["편관","정관"],水:["편인","정인"]},
  火:{火:["비견","겁재"],土:["식신","상관"],金:["편재","정재"],水:["편관","정관"],木:["편인","정인"]},
  土:{土:["비견","겁재"],金:["식신","상관"],水:["편재","정재"],木:["편관","정관"],火:["편인","정인"]},
  金:{金:["비견","겁재"],水:["식신","상관"],木:["편재","정재"],火:["편관","정관"],土:["편인","정인"]},
  水:{水:["비견","겁재"],木:["식신","상관"],火:["편재","정재"],土:["편관","정관"],金:["편인","정인"]},
};

const 오행_한글색 = {木:"#5a7a3a",火:"#8b2c2c",土:"#8b6914",金:"#5a6a7a",水:"#2c4a8b"};
const 오행_이름 = {木:"목",火:"화",土:"토",金:"금",水:"수"};

// ═══════════════════════════════════════════
//  만세력 계산
// ═══════════════════════════════════════════
function 연주_계산(y){
  return {천간:천간_순서[((y-4)%10+10)%10], 지지:지지_순서[((y-4)%12+12)%12]};
}
function 월주_계산(y,m){
  const 연간번호=((y-4)%10+10)%10;
  const 월간시작=[2,4,6,8,0,2,4,6,8,0][연간번호];
  return {
    천간:천간_순서[(월간시작+(m-1))%10],
    지지:지지_순서[(m+1)%12],
  };
}
function 일주_계산(y,m,d){
  const base=new Date(1900,0,1);
  const target=new Date(y,m-1,d);
  const diff=Math.floor((target-base)/86400000);
  return {
    천간:천간_순서[((diff%10)+10)%10],
    지지:지지_순서[((diff%12)+12)%12],
  };
}
function 시주_계산(일간,h){
  const 시idx=Math.floor(((h+1)%24)/2);
  const 일간번호=천간_데이터[일간].번호;
  const 시간시작=[0,2,4,6,8,0,2,4,6,8][일간번호];
  return {천간:천간_순서[(시간시작+시idx)%10], 지지:지지_순서[시idx]};
}
function 오행_점수(사주){
  const s={木:0,火:0,土:0,金:0,水:0};
  [사주.연주,사주.월주,사주.일주,사주.시주].forEach(p=>{
    s[천간_데이터[p.천간].오행]+=2;
    s[지지_데이터[p.지지].오행]+=2;
    장간[p.지지]?.forEach(g=>{ s[천간_데이터[g].오행]+=1; });
  });
  return s;
}
function 합충형_분석(사주){
  const 천간=[사주.연주.천간,사주.월주.천간,사주.일주.천간,사주.시주.천간];
  const 지지=[사주.연주.지지,사주.월주.지지,사주.일주.지지,사주.시주.지지];
  const r={합:[],충:[],형:[]};
  천간합_규칙.forEach(x=>{ if(x.구성.every(v=>천간.includes(v))) r.합.push({종류:"천간합",...x}); });
  육합_규칙.forEach(x=>{ if(x.구성.every(v=>지지.includes(v))) r.합.push({종류:"육합",...x}); });
  삼합_규칙.forEach(x=>{
    const m=x.구성.filter(v=>지지.includes(v));
    if(m.length>=2) r.합.push({종류:m.length===3?"삼합":"반합",이름:x.이름,화오행:x.화오행});
  });
  충_규칙.forEach(x=>{ if(x.구성.every(v=>지지.includes(v))) r.충.push(x); });
  형_규칙.forEach(x=>{ if(x.구성.every(v=>지지.includes(v))) r.형.push(x); });
  return r;
}
function 신강신약(사주,오행s){
  const 일오행=천간_데이터[사주.일주.천간].오행;
  const 생조맵={木:["水","木"],火:["木","火"],土:["火","土"],金:["土","金"],水:["金","水"]};
  const 생조점수=생조맵[일오행].reduce((a,o)=>a+오행s[o],0);
  const 전체=Object.values(오행s).reduce((a,b)=>a+b,0);
  const 비율=생조점수/전체;
  if(비율>=0.55) return {판정:"신강(身强)",비율,설명:"일간의 기운이 왕성합니다."};
  if(비율<=0.40) return {판정:"신약(身弱)",비율,설명:"일간의 기운이 다소 약합니다."};
  return {판정:"중화(中和)",비율,설명:"오행의 균형이 잘 잡혀 있습니다."};
}
function 십신_계산(일간,대상){
  if(일간===대상) return "일간";
  const 일오=천간_데이터[일간].오행;
  const 대오=천간_데이터[대상].오행;
  const 일음=천간_데이터[일간].음양;
  const 대음=천간_데이터[대상].음양;
  const pair=십신_테이블[일오][대오];
  if(!pair) return "-";
  return 일음===대음?pair[0]:pair[1];
}

// ═══════════════════════════════════════════
//  스타일 상수 (한지 - 관상앱 토큰과 통일, 사주 시그니처 와인색 유지)
// ═══════════════════════════════════════════
const C = {
  paper:   "#fafaf7",  // 관상앱 통일
  paper2:  "#f3f1ea",  // 관상앱 통일
  paper3:  "#e8e3d4",  // 사주 카드 음영용 (살짝 어두운 한지)
  ink:     "#1a1a1a",  // 관상앱 통일
  inkSoft: "#333333",  // 관상앱 통일
  inkFade: "#6b6b6b",  // 관상앱 통일
  red:     "#8b1a1a",  // 사주 시그니처 와인 (유지)
  redSoft: "#b52a2a",  // 사주 시그니처 (유지)
  gold:    "#b8932f",  // 관상앱 통일
  goldSoft:"#d4af37",  // 관상앱 통일
  border:  "#d9d4c5",  // 관상앱 통일
  shadow:  "rgba(26,26,26,0.10)",
};

const base = {
  fontFamily:"'Noto Serif KR', 'Noto Serif', 'UnBatang', Georgia, serif",
  background: C.paper,
  color: C.ink,
  minHeight:"100vh",
};

// ═══════════════════════════════════════════
//  서브 컴포넌트
// ═══════════════════════════════════════════
function Divider(){
  return (
    <div style={{display:"flex",alignItems:"center",gap:8,margin:"18px 0"}}>
      <div style={{flex:1,height:1,background:`linear-gradient(90deg,transparent,${C.border})`}}/>
      <span style={{color:C.gold,fontSize:12}}>◆</span>
      <div style={{flex:1,height:1,background:`linear-gradient(90deg,${C.border},transparent)`}}/>
    </div>
  );
}

function SectionTitle({children}){
  return (
    <div style={{
      display:"flex",alignItems:"center",gap:10,marginBottom:14,
    }}>
      <div style={{width:3,height:18,background:C.red,borderRadius:2}}/>
      <span style={{fontSize:13,fontWeight:700,color:C.inkSoft,letterSpacing:2}}>{children}</span>
    </div>
  );
}

function Card({children,style={}}){
  return (
    <div style={{
      background:C.paper2,
      border:`1px solid ${C.border}`,
      borderRadius:4,
      padding:"18px 16px",
      boxShadow:`2px 3px 10px ${C.shadow}, inset 0 1px 0 rgba(255,255,255,0.6)`,
      ...style,
    }}>{children}</div>
  );
}

function 간지카드({주,label,일간}){
  const 천=천간_데이터[주.천간];
  const 지=지지_데이터[주.지지];
  const 신=일간&&주.천간!==일간?십신_계산(일간,주.천간):null;
  const c=오행_한글색[천.오행];
  return (
    <div style={{
      flex:1, textAlign:"center",
      background:`linear-gradient(180deg,${C.paper} 0%,${C.paper3} 100%)`,
      border:`1px solid ${C.border}`,
      borderRadius:4, padding:"12px 6px",
      boxShadow:`inset 0 1px 0 rgba(255,255,255,0.8), 1px 2px 6px ${C.shadow}`,
      position:"relative",
    }}>
      <div style={{fontSize:10,color:C.inkFade,letterSpacing:2,marginBottom:6}}>{label}</div>
      <div style={{fontSize:32,fontWeight:900,color:c,lineHeight:1.1,fontFamily:"serif"}}>{주.천간}</div>
      <div style={{fontSize:10,color:C.inkFade,margin:"2px 0"}}>{오행_이름[천.오행]} {천.음양}</div>
      {신&&<div style={{fontSize:10,color:C.red,marginBottom:4,fontWeight:600}}>{신}</div>}
      <div style={{
        width:28,height:1,background:C.border,margin:"6px auto",
      }}/>
      <div style={{fontSize:32,fontWeight:900,color:c,lineHeight:1.1,fontFamily:"serif"}}>{주.지지}</div>
      <div style={{fontSize:10,color:C.inkFade,marginTop:2}}>{지.동물}</div>
      <div style={{fontSize:10,color:C.inkFade}}>{오행_이름[지.오행]} {지.음양}</div>
    </div>
  );
}

function 오행바({점수}){
  const 최대=Math.max(...Object.values(점수),1);
  const 이모지={木:"木",火:"火",土:"土",金:"金",水:"水"};
  return (
    <div style={{display:"flex",flexDirection:"column",gap:7}}>
      {Object.entries(점수).map(([오행,값])=>(
        <div key={오행} style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:20,textAlign:"center",fontSize:12,color:오행_한글색[오행],fontWeight:700}}>{이모지[오행]}</div>
          <div style={{width:24,fontSize:11,color:C.inkFade}}>{오행_이름[오행]}</div>
          <div style={{flex:1,background:C.paper3,borderRadius:2,height:8,overflow:"hidden",border:`1px solid ${C.border}`}}>
            <div style={{
              width:`${(값/최대)*100}%`,height:"100%",
              background:오행_한글색[오행],opacity:.75,
              transition:"width .8s ease",
            }}/>
          </div>
          <div style={{width:20,fontSize:11,color:C.inkFade,textAlign:"right"}}>{값}</div>
        </div>
      ))}
    </div>
  );
}

function StreamText({text,done}){
  return (
    <div style={{
      fontSize:13.5,lineHeight:2,color:C.inkSoft,
      whiteSpace:"pre-wrap",letterSpacing:.3,
    }}>
      {text}
      {!done&&<span style={{
        display:"inline-block",width:2,height:14,
        background:C.red,marginLeft:2,
        animation:"blink 1s step-end infinite",
      }}/>}
    </div>
  );
}

// ═══════════════════════════════════════════
//  메인 페이지
// ═══════════════════════════════════════════
const STEPS = ["입력","관심사","결과"];

export default function SajuPage(){
  const nav = useNavigate();
  const [step,setStep]=useState(0);
  const [form,setForm]=useState({년:"",월:"",일:"",시:"",성별:"남"});
  const [관심사,set관심사]=useState([]);
  const [결과,set결과]=useState(null);
  const [해석,set해석]=useState("");
  const [해석완료,set해석완료]=useState(false);
  const [loading,setLoading]=useState(false);
  const [aiLoading,setAiLoading]=useState(false);

  // CSS 애니메이션 삽입
  useEffect(()=>{
    const style=document.createElement("style");
    style.textContent=`
      @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
      @keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
      .saju-fade-in{animation:fadeIn .5s ease forwards}
      .saju-page input:focus{outline:none!important;border-color:${C.red}!important;}
      .saju-page button:active{transform:scale(.97)}
    `;
    document.head.appendChild(style);
    return ()=>document.head.removeChild(style);
  },[]);

  const 관심사목록=[
    {id:"연애",label:"연애 · 결혼운",icon:"❦"},
    {id:"재물",label:"직업 · 재물운",icon:"◎"},
    {id:"건강",label:"건강운",icon:"◈"},
    {id:"올해",label:"올해 운세",icon:"◇"},
  ];

  const toggle관심사=(id)=>{
    set관심사(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id]);
  };

  const 사주분석하기=()=>{
    const {년,월,일,시}=form;
    if(!년||!월||!일||!시) return alert("생년월일시를 모두 입력해주세요.");
    const y=parseInt(년),m=parseInt(월),d=parseInt(일),h=parseInt(시);
    if(y<1900||y>2100||m<1||m>12||d<1||d>31||h<0||h>23)
      return alert("유효한 날짜와 시각을 입력해주세요.");
    setLoading(true);
    setTimeout(()=>{
      const 연주=연주_계산(y);
      const 월주=월주_계산(y,m);
      const 일주=일주_계산(y,m,d);
      const 시주=시주_계산(일주.천간,h);
      const 사주={연주,월주,일주,시주};
      const 오행s=오행_점수(사주);
      const 신강=신강신약(사주,오행s);
      const 합충형=합충형_분석(사주);
      set결과({사주,오행s,신강,합충형,일간:일주.천간,입력:{y,m,d,h,성별:form.성별}});
      setLoading(false);
      setStep(2);
      호출_AI해석({사주,오행s,신강,합충형,일간:일주.천간,입력:{y,m,d,h,성별:form.성별}});
    },500);
  };

  const 호출_AI해석=async(data)=>{
    setAiLoading(true);
    set해석("");
    set해석완료(false);
    const {사주,오행s,신강,합충형,일간,입력}=data;

    // 현재 날짜 (AI 가 자기 학습 cutoff 시점을 '올해' 로 추정하는 것 방지)
    const 오늘=new Date();
    const 현재년=오늘.getFullYear();
    const 현재월=오늘.getMonth()+1;
    const 현재일=오늘.getDate();

    const 관심사_텍스트=관심사.length>0?관심사.join(", "):"전반적인 운세";
    const 합_목록=합충형.합.map(x=>x.이름).join(", ")||"없음";
    const 충_목록=합충형.충.map(x=>x.이름).join(", ")||"없음";
    const 형_목록=합충형.형.map(x=>x.이름).join(", ")||"없음";
    const 오행_분포=Object.entries(오행s).map(([k,v])=>`${k}:${v}`).join(", ");

    const prompt=`당신은 30년 경력의 사주명리학 전문가입니다. 아래 사주 데이터를 바탕으로 한국어로 친절하고 따뜻하게 해석해주세요.

【중요 - 현재 시점】
오늘은 ${현재년}년 ${현재월}월 ${현재일}일입니다. 당신의 학습 데이터 시점과 무관하게 반드시 이 날짜를 '오늘'로 간주하고, '올해'는 ${현재년}년임을 명심하세요. 다른 연도를 '올해'로 언급하지 마세요.

【사주팔자】
- 생년월일시: ${입력.y}년 ${입력.m}월 ${입력.d}일 ${입력.h}시
- 성별: ${입력.성별}성
- 연주(年柱): ${사주.연주.천간}${사주.연주.지지}
- 월주(月柱): ${사주.월주.천간}${사주.월주.지지}
- 일주(日柱): ${사주.일주.천간}${사주.일주.지지}  ← 일간(나): ${일간}
- 시주(時柱): ${사주.시주.천간}${사주.시주.지지}

【오행 분포】 ${오행_분포}
【신강/신약】 ${신강.판정} (생조비율 ${Math.round(신강.비율*100)}%)
【합】 ${합_목록}
【충】 ${충_목록}
【형】 ${형_목록}

【사용자 관심 분야】 ${관심사_텍스트}

다음 순서로 해석해주세요:

1. ✦ 전체 기운 요약 (3~4문장: 이 사람의 일간과 오행 특성, 타고난 기질)
2. ✦ ${관심사.includes("연애")?"연애·결혼운 (2~3문장)":""}${관심사.includes("재물")?"\n✦ 직업·재물운 (2~3문장)":""}${관심사.includes("건강")?"\n✦ 건강운 (2~3문장)":""}${관심사.includes("올해")?`\n✦ 올해(${현재년}년) 운세 (2~3문장)`:""}
3. ✦ 합충형이 있다면 그 영향 설명 (없으면 생략)
4. ✦ 조언 한마디 (따뜻하게, 2문장)

한자는 괄호 안에 한글 설명을 덧붙여주세요. 전문용어는 쉽게 풀어써주세요. 경어체로 작성하세요.`;

    try {
      const res=await fetch("/api/saju",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          messages:[{role:"user",content:prompt}],
        }),
      });

      if(!res.ok){
        set해석(`오류가 발생했습니다 (${res.status}). API 키와 배포 상태를 확인해주세요.`);
        set해석완료(true);
        setAiLoading(false);
        return;
      }

      const reader=res.body.getReader();
      const decoder=new TextDecoder();
      let buffer="";

      while(true){
        const {done,value}=await reader.read();
        if(done) break;
        buffer+=decoder.decode(value,{stream:true});
        const lines=buffer.split("\n");
        buffer=lines.pop()||"";
        for(const line of lines){
          if(!line.startsWith("data:")) continue;
          const data=line.slice(5).trim();
          if(data==="[DONE]") continue;
          try{
            const json=JSON.parse(data);
            if(json.type==="content_block_delta"&&json.delta?.type==="text_delta"){
              set해석(p=>p+json.delta.text);
            }
          }catch{}
        }
      }
      set해석완료(true);
      setAiLoading(false);
    } catch(e){
      set해석("네트워크 오류가 발생했습니다. 다시 시도해주세요.");
      set해석완료(true);
      setAiLoading(false);
    }
  };

  // ── 렌더 ───────────────────────────────────
  return (
    <div className="saju-page" style={{...base, padding:"0 0 60px"}}>

      {/* 관상앱 공통 topbar */}
      <div className="topbar">
        <button className="back" onClick={()=>{
          if(step===0) nav('/');
          else if(step===2){ setStep(0); set결과(null); set해석(""); set해석완료(false); }
          else setStep(step-1);
        }}>
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h2>사 주 보 기</h2>
        <span className="spacer" />
      </div>

      {/* 단계 표시 */}
      <div style={{display:"flex",justifyContent:"center",gap:6,padding:"4px 0 20px"}}>
        {STEPS.map((s,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:6}}>
            <div style={{
              width:22,height:22,borderRadius:"50%",
              background:i<=step?C.red:C.paper2,
              border:`1px solid ${i<=step?C.red:C.border}`,
              display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:10,color:i<=step?C.paper:C.inkFade,
              fontWeight:700,
            }}>{i+1}</div>
            <span style={{fontSize:10,color:i<=step?C.ink:C.inkFade,letterSpacing:1}}>{s}</span>
            {i<STEPS.length-1&&<span style={{color:C.border,fontSize:10}}>›</span>}
          </div>
        ))}
      </div>

      <div style={{maxWidth:500,margin:"0 auto",padding:"0 20px"}}>

        {/* ── STEP 0: 입력 ── */}
        {step===0&&(
          <div className="saju-fade-in" style={{display:"flex",flexDirection:"column",gap:14}}>
            <Card>
              <SectionTitle>생년월일시 입력</SectionTitle>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                {[
                  {name:"년",label:"출생 연도",ph:"예) 1990"},
                  {name:"월",label:"월 (1~12)",ph:"예) 8"},
                  {name:"일",label:"일 (1~31)",ph:"예) 15"},
                  {name:"시",label:"출생 시 (0~23)",ph:"예) 14"},
                ].map(f=>(
                  <div key={f.name}>
                    <label style={{fontSize:11,color:C.inkFade,display:"block",marginBottom:4,letterSpacing:1}}>
                      {f.label}
                    </label>
                    <input
                      name={f.name} type="number" placeholder={f.ph}
                      value={form[f.name]}
                      onChange={e=>setForm(p=>({...p,[e.target.name]:e.target.value}))}
                      style={{
                        width:"100%",boxSizing:"border-box",
                        background:C.paper,border:`1px solid ${C.border}`,
                        borderRadius:3,padding:"9px 10px",
                        fontSize:14,color:C.ink,
                        fontFamily:"'Noto Serif KR',serif",
                        boxShadow:`inset 1px 1px 3px ${C.shadow}`,
                      }}
                    />
                  </div>
                ))}
              </div>

              <Divider/>

              <div>
                <label style={{fontSize:11,color:C.inkFade,display:"block",marginBottom:6,letterSpacing:1}}>성별</label>
                <div style={{display:"flex",gap:8}}>
                  {["남","여"].map(g=>(
                    <button key={g} onClick={()=>setForm(p=>({...p,성별:g}))} style={{
                      flex:1,padding:"9px",
                      background:form.성별===g?C.red:C.paper,
                      border:`1px solid ${form.성별===g?C.red:C.border}`,
                      borderRadius:3,
                      color:form.성별===g?C.paper:C.inkFade,
                      cursor:"pointer",fontWeight:700,fontSize:13,
                      fontFamily:"'Noto Serif KR',serif",
                      transition:"all .2s",
                    }}>{g}성</button>
                  ))}
                </div>
              </div>
            </Card>

            <button onClick={()=>{
              const {년,월,일,시}=form;
              if(!년||!월||!일||!시) return alert("생년월일시를 모두 입력해주세요.");
              setStep(1);
            }} style={{
              width:"100%",padding:"14px",
              background:`linear-gradient(180deg,${C.red} 0%,#6b1414 100%)`,
              border:"none",borderRadius:3,color:C.paper,
              fontSize:14,fontWeight:700,cursor:"pointer",letterSpacing:3,
              fontFamily:"'Noto Serif KR',serif",
              boxShadow:`0 3px 8px rgba(139,26,26,.4)`,
            }}>다음 단계 →</button>
          </div>
        )}

        {/* ── STEP 1: 관심사 ── */}
        {step===1&&(
          <div className="saju-fade-in" style={{display:"flex",flexDirection:"column",gap:14}}>
            <Card>
              <SectionTitle>궁금한 것을 선택해주세요</SectionTitle>
              <p style={{fontSize:12,color:C.inkFade,margin:"0 0 16px",lineHeight:1.7,letterSpacing:.3}}>
                사주 풀이에서 중점적으로 살펴볼 분야를 선택하세요.<br/>
                복수 선택 가능합니다.
              </p>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {관심사목록.map(item=>{
                  const sel=관심사.includes(item.id);
                  return (
                    <button key={item.id} onClick={()=>toggle관심사(item.id)} style={{
                      display:"flex",alignItems:"center",gap:12,
                      padding:"13px 14px",textAlign:"left",
                      background:sel?`rgba(139,26,26,.08)`:C.paper,
                      border:`1px solid ${sel?C.red:C.border}`,
                      borderRadius:3,cursor:"pointer",
                      transition:"all .15s",
                      fontFamily:"'Noto Serif KR',serif",
                    }}>
                      <span style={{
                        width:22,height:22,borderRadius:"50%",
                        background:sel?C.red:C.paper3,
                        border:`1px solid ${sel?C.red:C.border}`,
                        display:"flex",alignItems:"center",justifyContent:"center",
                        fontSize:10,color:sel?C.paper:C.inkFade,flexShrink:0,
                      }}>{sel?"✓":item.icon}</span>
                      <span style={{fontSize:14,color:sel?C.red:C.inkSoft,fontWeight:sel?700:400,letterSpacing:1}}>
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card>

            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>setStep(0)} style={{
                flex:1,padding:"13px",
                background:C.paper2,border:`1px solid ${C.border}`,
                borderRadius:3,color:C.inkFade,cursor:"pointer",
                fontSize:13,fontFamily:"'Noto Serif KR',serif",
              }}>← 이전</button>
              <button onClick={사주분석하기} disabled={loading} style={{
                flex:2,padding:"13px",
                background:loading?C.paper2:`linear-gradient(180deg,${C.red} 0%,#6b1414 100%)`,
                border:"none",borderRadius:3,
                color:loading?C.inkFade:C.paper,
                cursor:loading?"default":"pointer",
                fontSize:14,fontWeight:700,letterSpacing:3,
                fontFamily:"'Noto Serif KR',serif",
                boxShadow:loading?"none":`0 3px 8px rgba(139,26,26,.4)`,
              }}>
                {loading?"분석 중…":"✦ 사주 풀이 보기"}
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 2: 결과 ── */}
        {step===2&&결과&&(
          <div className="saju-fade-in" style={{display:"flex",flexDirection:"column",gap:14}}>

            {/* 사주팔자 */}
            <Card>
              <SectionTitle>사주팔자 (四柱八字)</SectionTitle>
              <div style={{display:"flex",gap:6}}>
                {[
                  {주:결과.사주.연주,label:"年柱"},
                  {주:결과.사주.월주,label:"月柱"},
                  {주:결과.사주.일주,label:"日柱"},
                  {주:결과.사주.시주,label:"時柱"},
                ].map((item,i)=>(
                  <간지카드 key={i} {...item} 일간={i!==2?결과.일간:null}/>
                ))}
              </div>
              <div style={{
                marginTop:12,textAlign:"center",fontSize:11,
                color:C.inkFade,letterSpacing:1,
              }}>
                일간(나): <span style={{color:오행_한글색[천간_데이터[결과.일간].오행],fontWeight:700}}>
                  {결과.일간}({오행_이름[천간_데이터[결과.일간].오행]})
                </span> · {결과.입력.성별}성
              </div>
            </Card>

            {/* 오행 분포 + 신강신약 */}
            <Card>
              <SectionTitle>오행 분포 · 신강신약</SectionTitle>
              <오행바 점수={결과.오행s}/>
              <Divider/>
              <div style={{
                background:C.paper,border:`1px solid ${C.border}`,
                borderRadius:3,padding:"10px 12px",
                display:"flex",alignItems:"center",gap:10,
              }}>
                <span style={{
                  padding:"3px 10px",borderRadius:2,
                  background:C.red,color:C.paper,
                  fontSize:12,fontWeight:700,letterSpacing:1,flexShrink:0,
                }}>{결과.신강.판정}</span>
                <span style={{fontSize:12,color:C.inkFade,lineHeight:1.6}}>
                  {결과.신강.설명}
                </span>
              </div>
            </Card>

            {/* 합충형 */}
            {(결과.합충형.합.length>0||결과.합충형.충.length>0||결과.합충형.형.length>0)&&(
              <Card>
                <SectionTitle>합(合) · 충(沖) · 형(刑)</SectionTitle>
                {결과.합충형.합.length>0&&(
                  <div style={{marginBottom:8}}>
                    <span style={{fontSize:11,color:C.inkFade,letterSpacing:1}}>합(合) </span>
                    {결과.합충형.합.map((h,i)=>(
                      <span key={i} style={{
                        display:"inline-block",margin:"2px 3px",
                        padding:"3px 10px",borderRadius:2,
                        background:"rgba(90,122,58,.1)",border:"1px solid rgba(90,122,58,.3)",
                        color:"#3d5a20",fontSize:11,
                      }}>{h.이름} → {h.화오행}</span>
                    ))}
                  </div>
                )}
                {결과.합충형.충.length>0&&(
                  <div style={{marginBottom:8}}>
                    <span style={{fontSize:11,color:C.inkFade,letterSpacing:1}}>충(沖) </span>
                    {결과.합충형.충.map((c,i)=>(
                      <span key={i} style={{
                        display:"inline-block",margin:"2px 3px",
                        padding:"3px 10px",borderRadius:2,
                        background:"rgba(139,26,26,.08)",border:"1px solid rgba(139,26,26,.25)",
                        color:C.red,fontSize:11,
                      }}>{c.이름}</span>
                    ))}
                  </div>
                )}
                {결과.합충형.형.length>0&&(
                  <div>
                    <span style={{fontSize:11,color:C.inkFade,letterSpacing:1}}>형(刑) </span>
                    {결과.합충형.형.map((f,i)=>(
                      <span key={i} style={{
                        display:"inline-block",margin:"2px 3px",
                        padding:"3px 10px",borderRadius:2,
                        background:"rgba(154,124,46,.1)",border:"1px solid rgba(154,124,46,.3)",
                        color:C.gold,fontSize:11,
                      }}>{f.이름}</span>
                    ))}
                  </div>
                )}
              </Card>
            )}

            {/* AI 해석 */}
            <Card style={{borderColor:C.red,boxShadow:`2px 3px 12px rgba(139,26,26,.15), inset 0 1px 0 rgba(255,255,255,.6)`}}>
              <SectionTitle>✦ 사주 한글 풀이</SectionTitle>

              <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:14}}>
                {관심사.length>0
                  ? 관심사.map(id=>(
                    <span key={id} style={{
                      padding:"2px 10px",borderRadius:2,
                      background:"rgba(139,26,26,.08)",border:`1px solid rgba(139,26,26,.2)`,
                      color:C.red,fontSize:10,letterSpacing:1,
                    }}>{관심사목록.find(x=>x.id===id)?.label}</span>
                  ))
                  : <span style={{fontSize:11,color:C.inkFade}}>전반적인 운세</span>
                }
              </div>

              <div style={{
                background:C.paper,
                border:`1px solid ${C.border}`,
                borderRadius:3,padding:"14px 14px",
                minHeight:120,
                boxShadow:`inset 1px 1px 4px ${C.shadow}`,
              }}>
                {aiLoading&&!해석&&(
                  <div style={{color:C.inkFade,fontSize:13,textAlign:"center",padding:"20px 0",letterSpacing:2}}>
                    <span style={{animation:"blink 1.2s step-end infinite",display:"inline-block"}}>
                      ◆
                    </span>{" "}
                    사주를 해석하고 있습니다…
                  </div>
                )}
                {해석&&<StreamText text={해석} done={해석완료}/>}
              </div>

              {해석완료&&(
                <div style={{marginTop:10,textAlign:"right"}}>
                  <button onClick={()=>호출_AI해석(결과)} style={{
                    padding:"6px 14px",fontSize:11,
                    background:"transparent",border:`1px solid ${C.border}`,
                    borderRadius:2,color:C.inkFade,cursor:"pointer",
                    fontFamily:"'Noto Serif KR',serif",letterSpacing:1,
                  }}>↺ 다시 풀이</button>
                </div>
              )}
            </Card>

            {/* 다시 시작 */}
            <button onClick={()=>{
              setStep(0); set결과(null); set해석(""); set해석완료(false);
              setForm({년:"",월:"",일:"",시:"",성별:"남"});
              set관심사([]);
            }} style={{
              width:"100%",padding:"12px",
              background:"transparent",
              border:`1px solid ${C.border}`,
              borderRadius:3,color:C.inkFade,
              cursor:"pointer",fontSize:12,letterSpacing:2,
              fontFamily:"'Noto Serif KR',serif",
            }}>← 처음으로</button>

            <div style={{textAlign:"center",fontSize:10,color:C.inkFade,letterSpacing:1,paddingTop:4,lineHeight:1.6}}>
              ※ 본 풀이는 {new Date().getFullYear()}년 {new Date().getMonth()+1}월 기준이며, 재미를 위한 콘텐츠입니다<br/>
              ※ 분석을 위해 사주 데이터가 Anthropic API로 전송되며, 모델 학습에 사용되지 않고 7일 후 자동 삭제됩니다
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
