'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {completeGoogle} from '../../../../lib/google-oauth-client';
import {ACCOUNT_PATH} from '../../../../lib/google-oauth.mjs';
export default function GoogleCallback(){
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
  let active=true;
  const search=location.search,hash=location.hash;
  // The single in-flight exchange survives strict-mode re-mounts.
  const result=completeGoogle(search,hash);
  result.then(()=>{if(active)location.replace(ACCOUNT_PATH)}).catch(()=>{if(active){history.replaceState(null,'','/auth/google/callback');setFailed(true)}});
  return()=>{active=false};
 },[]);
 return <main className="auth-card"><h1>{failed?'Google sign-in could not be completed':'Signing you in securely'}</h1>{failed?<><p role="alert">Return to your account and try again, or continue with email.</p><Link className="sun-primary" href="/account">Back to sign in</Link></>:<p role="status">Verifying your account…</p>}</main>
}
