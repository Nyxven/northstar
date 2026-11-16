import {SignJWT,jwtVerify} from 'jose';import {cookies} from 'next/headers';
const COOKIE='northstar_session';function secret(){const v=process.env.SESSION_SECRET;if(!v||v.length<32)throw new Error('SESSION_SECRET must be at least 32 characters.');return new TextEncoder().encode(v)}
export type SessionUser={id:string,email:string};
export async function createSession(user:SessionUser){const token=await new SignJWT({role:'user',uid:user.id,email:user.email}).setProtectedHeader({alg:'HS256'}).setIssuedAt().setExpirationTime('7d').sign(secret());const jar=await cookies();jar.set(COOKIE,token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:604800})}
export async function getCurrentUser():Promise<SessionUser|null>{const jar=await cookies(),token=jar.get(COOKIE)?.value;if(!token)return null;try{const {payload}=await jwtVerify(token,secret());if(payload.role!=='user'||typeof payload.uid!=='string'||typeof payload.email!=='string')return null;return{id:payload.uid,email:payload.email}}catch{return null}}
export async function isAuthenticated(){return !!(await getCurrentUser())}
export async function clearSession(){const jar=await cookies();jar.set(COOKIE,'',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:0})}
