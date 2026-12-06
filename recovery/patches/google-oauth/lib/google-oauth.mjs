export const SOLAR_ORIGIN='https://master-solar-os.vercel.app';
export const GOOGLE_CALLBACK=SOLAR_ORIGIN+'/auth/google/callback';
export const ACCOUNT_PATH='/account';
export function parseGoogleCallback(search,hash=''){
 const p=new URLSearchParams(search);
 if(hash||p.has('error')||p.has('error_description')||p.getAll('code').length!==1)return null;
 const code=p.get('code');
 return code&&code.length<=2048&&/^[A-Za-z0-9_-]+$/.test(code)?code:null;
}
export function isVerifiedIdentity(user){return !!(user?.id&&user?.email_confirmed_at&&!user.is_anonymous);}
