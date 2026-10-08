"use client";

import {useState} from "react";
import {signIn} from "next-auth/react";

const googleEnabled=process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED==="true";

export default function Login(){
  const[error,setError]=useState("");
  const[busy,setBusy]=useState(false);
  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError("");
    const form=new FormData(event.currentTarget);
    const result=await signIn("credentials",{email:form.get("email"),password:form.get("password"),redirect:false,callbackUrl:"/account"});
    if(result?.error){setError("Email or password is incorrect.");setBusy(false);return}
    location.href=result?.url??"/account";
  }
  return <main className="wrap flex min-h-[65vh] items-center justify-center py-14"><form onSubmit={submit} className="panel w-full max-w-md rounded-xl p-7">
    <p className="eyebrow">WELCOME BACK, PLAYER</p><h1 className="mt-2 font-display text-3xl font-bold">Sign in</h1>
    <label className="mt-6 block text-xs text-[#aab1bd]">Email<input required name="email" type="email" autoComplete="email" className="mt-2 w-full rounded border border-[#333a47] bg-[#0a0d13] p-3 text-sm outline-none focus:border-[#c5ff4a]"/></label>
    <label className="mt-4 block text-xs text-[#aab1bd]">Password<input required name="password" type="password" autoComplete="current-password" className="mt-2 w-full rounded border border-[#333a47] bg-[#0a0d13] p-3 text-sm outline-none focus:border-[#c5ff4a]"/></label>
    {error&&<p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
    <button disabled={busy} className="lime-button mt-6 w-full py-3">{busy?"Signing in…":"Sign in"}</button>
    {googleEnabled&&<><div className="my-5 flex items-center gap-3 text-[10px] text-[#737c89]"><span className="h-px flex-1 bg-[#303643]"/>OR<span className="h-px flex-1 bg-[#303643]"/></div><button type="button" onClick={()=>void signIn("google",{callbackUrl:"/account"})} className="outline-button w-full py-3 text-sm">Continue with Google</button></>}
    <p className="mt-5 text-center text-sm text-[#a4acb8]">New to JOE&apos;s Store? <a href="/register" className="text-[#c5ff4a]">Create an account</a></p>
  </form></main>;
}

