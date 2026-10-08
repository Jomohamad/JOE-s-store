"use client";import {signOut} from "next-auth/react";
export function SignOutButton(){return <button onClick={()=>signOut({callbackUrl:"/"})} className="outline-button px-3 py-2 text-xs">Sign out</button>}
