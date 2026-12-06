'use client';
import {useRef,useState} from 'react';
import {useAccount} from '../business-session';
import {startGoogle} from '../../lib/google-oauth-client';
export default function GoogleEntry(){
 const {ready,user}=useAccount(),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),lock=useRef(false);
 if(process.env.NEXT_PUBLIC_SOLAR_GOOGLE_AUTH_ENABLED!=='true'||!ready||user)return null;
 async function start(){
  if(lock.current)return;
  lock.current=true;setBusy(true);setNotice('');
  try{await startGoogle()}catch{setNotice('Google sign-in could not start. Try again or continue with email.');lock.current=false;setBusy(false);}
 }
 return <section className="card solar-google-entry" aria-label="Account sign-in options" style={{maxWidth:480,margin:'16px auto 0',padding:16}}>
 <button type="button" onClick={start} disabled={busy} aria-busy={busy} style={{display:'flex',alignItems:'center',justifyContent:'center',gap:12,width:'100%',minHeight:48,border:'1px solid #64748b',borderRadius:10,background:'#fff',color:'#202124',font:'inherit',fontWeight:650,cursor:busy?'wait':'pointer'}}>
 <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.9 6.1-15z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1a12.3 12.3 0 0 1-18.3-6.4H5.8v5.3A20 20 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2l-6.8-5.3a20 20 0 0 0 0 17.8z"/><path fill="#EA4335" d="M24 11.9c3 0 5.7 1 7.8 3l5.9-5.8A20 20 0 0 0 5.8 15.1l6.8 5.3A12 12 0 0 1 24 11.9z"/></svg>
 {busy?'Connecting to Google…':'Continue with Google'}</button>
 {notice&&<p role="alert">{notice}</p>}
 <div style={{display:'flex',gap:12,alignItems:'center',marginTop:16,fontSize:13}}><span aria-hidden="true" style={{height:1,background:'currentColor',opacity:.25,flex:1}}/>or continue with email<span aria-hidden="true" style={{height:1,background:'currentColor',opacity:.25,flex:1}}/></div>
 </section>
}
