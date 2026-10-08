"use client";

import {useState} from "react";
import {signIn} from "next-auth/react";

const googleEnabled=process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED==="true";

export default function Register(){
  const[error,setError]=useState("");
  const[busy,setBusy]=useState(false);
  const[password,setPassword]=useState("");
  const[confirmPassword,setConfirmPassword]=useState("");
  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setError("");
    if(password!==confirmPassword){setError("Your passwords do not match.");return}
    setBusy(true);
    const form=new FormData(event.currentTarget);
    const response=await fetch("/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:form.get("name"),email:form.get("email"),password,confirmPassword})});
    const result=await response.json();
    if(!response.ok){setError(result.error??"Registration failed.");setBusy(false);return}
    const login=await signIn("credentials",{email:form.get("email"),password,redirect:false});
    if(login?.error){location.href="/login?registered=1";return}
    location.href="/account";
  }
  return <main className="wrap flex min-h-[65vh] items-center justify-center py-14"><form onSubmit={submit} className="panel w-full max-w-md rounded-xl p-7">
    <p className="eyebrow">JOIN THE LOBBY</p><h1 className="mt-2 font-display text-3xl font-bold">Create your account</h1>
    <label className="mt-6 block text-xs text-[#aab1bd]">Name<input required minLength={2} maxLength={80} name="name" autoComplete="name" className="mt-2 w-full rounded border border-[#333a47] bg-[#0a0d13] p-3 text-sm outline-none focus:border-[#c5ff4a]"/></label>
    <label className="mt-4 block text-xs text-[#aab1bd]">Email<input required type="email" name="email" autoComplete="email" className="mt-2 w-full rounded border border-[#333a47] bg-[#0a0d13] p-3 text-sm outline-none focus:border-[#c5ff4a]"/></label>
    <label className="mt-4 block text-xs text-[#aab1bd]">Password<input required minLength={12} maxLength={128} type="password" name="password" autoComplete="new-password" value={password} onChange={event=>setPassword(event.target.value)} className="mt-2 w-full rounded border border-[#333a47] bg-[#0a0d13] p-3 text-sm outline-none focus:border-[#c5ff4a]"/><span className="mt-1 block text-[10px] text-[#848c99]">Use at least 12 characters.</span></label>
    <label className="mt-4 block text-xs text-[#aab1bd]">Confirm password<input required minLength={12} maxLength={128} type="password" name="confirmPassword" autoComplete="new-password" value={confirmPassword} onChange={event=>setConfirmPassword(event.target.value)} className="mt-2 w-full rounded border border-[#333a47] bg-[#0a0d13] p-3 text-sm outline-none focus:border-[#c5ff4a]"/></label>
    {error&&<p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
    <button disabled={busy} className="lime-button mt-6 w-full py-3">{busy?"Creating account…":"Create account"}</button>
    {googleEnabled&&<><div className="my-5 flex items-center gap-3 text-[10px] text-[#737c89]"><span className="h-px flex-1 bg-[#303643]"/>OR<span className="h-px flex-1 bg-[#303643]"/></div><button type="button" onClick={()=>void signIn("google",{callbackUrl:"/account"})} className="outline-button w-full py-3 text-sm">Continue with Google</button></>}
    <p className="mt-5 text-center text-sm text-[#a4acb8]">Already a member? <a href="/login" className="text-[#c5ff4a]">Sign in</a></p>
  </form></main>;
}

