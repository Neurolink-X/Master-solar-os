'use client';
import {createClient} from '@supabase/supabase-js';
import {GOOGLE_CALLBACK,isVerifiedIdentity,parseGoogleCallback} from './google-oauth.mjs';
let client,completion;
function oauthClient(){
 // Keep the existing project's default storage key so the account's existing client can read this session.
 return client??=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{auth:{flowType:'pkce',detectSessionInUrl:false,persistSession:true,autoRefreshToken:true}});
}
export async function startGoogle(){
 const {data,error}=await oauthClient().auth.signInWithOAuth({provider:'google',options:{redirectTo:GOOGLE_CALLBACK,skipBrowserRedirect:true}});
 if(error||!data?.url)throw Error('Google sign-in unavailable');
 const url=new URL(data.url),provider=new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
 if(url.protocol!=='https:'||url.origin!==provider.origin||url.pathname!=='/auth/v1/authorize')throw Error('Unexpected authorization URL');
 window.location.assign(url.href);
}
export function completeGoogle(search,hash){
 // One exchange per page lifecycle, including React strict-mode effects.
 if(completion)return completion;
 completion=(async()=>{
  const code=parseGoogleCallback(search,hash);
  if(!code)throw Error('Invalid or cancelled sign-in');
  const c=oauthClient();
  const {data,error}=await c.auth.exchangeCodeForSession(code);
  if(error||!data.session)throw Error('Unable to verify sign-in');
  const verified=await c.auth.getUser();
  if(verified.error||!isVerifiedIdentity(verified.data.user)){
   await c.auth.signOut({scope:'local'});
   throw Error('Verified account required');
  }
 })();
 return completion;
}
