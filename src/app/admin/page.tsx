import {redirect} from "next/navigation";
import {requireAdmin} from "@/lib/supabase/server";
import {createClient} from "@/lib/supabase/server";
import {money} from "@/lib/utils";
import {AdminContentEditor} from "@/components/admin-content-editor";

export const dynamic="force-dynamic";

export default async function Admin(){
  let auth:{user:Awaited<ReturnType<typeof requireAdmin>>["user"];isAdmin:boolean};
  try{const{user,isAdmin}=await requireAdmin();auth={user,isAdmin}}catch{redirect("/login?error=supabase_not_configured")}
  const {user,isAdmin}=auth;
  if(!user)redirect("/login?next=/admin");
  if(!isAdmin)redirect("/account");
  let metrics:{orders:number;customers:number;products:number;revenue:number}|null=null;
  try{
    const supabase=await createClient();
    const[orderCount,customerCount,productCount,revenueRows]=await Promise.all([
      supabase.from("orders").select("id",{count:"exact",head:true}),
      supabase.from("profiles").select("id",{count:"exact",head:true}),
      supabase.from("products").select("id",{count:"exact",head:true}),
      supabase.from("orders").select("total").in("status",["PAID","PROCESSING","COMPLETED"]),
    ]);
    const error=orderCount.error??customerCount.error??productCount.error??revenueRows.error;
    if(error)throw error;
    metrics={orders:orderCount.count??0,customers:customerCount.count??0,products:productCount.count??0,revenue:(revenueRows.data??[]).reduce((sum,order)=>sum+Number(order.total),0)};
  }catch(error){console.error("Admin dashboard metrics unavailable",error)}
  return <main className="wrap min-h-[65vh] py-12">
    <p className="eyebrow">JOE CONTROL ROOM</p>
    <h1 className="mt-2 font-display text-4xl font-bold">Admin overview</h1>
    <p className="mt-2 text-sm text-[#9299a8]">Manage catalog, pricing, store settings, offers, and testimonials from your database.</p>
    {metrics?<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[["Revenue",money(metrics.revenue)],["Orders",metrics.orders],["Customers",metrics.customers],["Products",metrics.products]].map(([name,value])=><div key={name} className="panel rounded-lg p-5"><p className="text-xs text-[#9299a8]">{name}</p><b className="mt-2 block font-display text-2xl">{value}</b></div>)}</div>:<div role="status" className="mt-6 rounded border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">Database not connected yet. Configure the Supabase DATABASE_URL and apply the migrations to enable the editor and dashboard data.</div>}
    <AdminContentEditor/>
    <div className="mt-8 grid gap-4 sm:grid-cols-2"><a href="/admin/categories" className="panel rounded-lg p-5 transition hover:border-[#c5ff4a]"><p className="eyebrow">CATALOG CONTROL</p><h2 className="mt-2 font-display text-xl font-bold">Manage categories →</h2></a><a href="/admin/offers" className="panel rounded-lg p-5 transition hover:border-[#c5ff4a]"><p className="eyebrow">PROMOTION CONTROL</p><h2 className="mt-2 font-display text-xl font-bold">Manage scheduled offers →</h2></a></div>
    <div className="panel mt-8 rounded-lg p-6"><h2 className="font-display text-lg font-bold">Secure admin access</h2><p className="mt-2 text-sm leading-6 text-[#9ba3b0]">Only accounts with the ADMIN role can read or change site content. Configure your first admin with ADMIN_EMAIL and ADMIN_PASSWORD, then run the seed command. For advanced changes, use the Supabase SQL editor with a trusted database role.</p></div>
  </main>;
}
