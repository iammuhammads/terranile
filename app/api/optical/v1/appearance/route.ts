import {createClient} from '@supabase/supabase-js';
import {accountConfig} from '@/lib/supabase/config';
import {parseAppearance} from '@/lib/optical/appearance';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex'};
const reply=(value:unknown,status:number)=>Response.json(value,{status,headers});
export async function POST(request:Request){
 const config=accountConfig();if(!config)return reply({error:'Developer accounts are not configured'},503);
 const token=request.headers.get('authorization')?.match(/^Bearer ([A-Za-z0-9._-]{30,4096})$/)?.[1];
 if(!token)return reply({error:'Authenticated developer session required'},401);
 if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return reply({error:'JSON required'},415);
 const reader=request.body?.getReader();if(!reader)return reply({error:'JSON required'},400);
 let length=0;const decoder=new TextDecoder();let body='';
 try{while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>4096){await reader.cancel();return reply({error:'Request too large'},413);}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();}catch{return reply({error:'Invalid request'},400);}
 let input:unknown;try{input=JSON.parse(body);}catch{return reply({error:'Invalid JSON'},400);}
 const appearance=parseAppearance(input);if(!appearance)return reply({error:'Invalid appearance settings'},400);
 const client=createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false}});
 try{const {data,error}=await client.auth.getUser(token);if(error||!data.user||!data.user.email_confirmed_at)return reply({error:'Verified developer session required'},401);}catch{return reply({error:'Account service unavailable'},503);}
 return reply({version:'appearance-v1',mode:'appearance-preview',appearance,verification:false},200);
}
