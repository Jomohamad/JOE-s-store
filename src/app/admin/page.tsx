import {redirect} from "next/navigation";
import {getServerSession} from "next-auth";
import {authOptions} from "@/lib/auth-options";
import {prisma} from "@/lib/prisma";
import {money} from "@/lib/utils";
import {AdminContentEditor} from "@/components/admin-content-editor";

export const dynamic="force-dynamic";

export default async function Admin(){
  const session=await getServerSession(authOptions);
  if(!session?.user?.id)redirect("/login");
  if(session.user.role!=="ADMIN")redirect("/account");
  let metrics:{orders:number;customers:number;products:number;revenue:number}|null=null;
  try{
    const[orders,customers,products,revenue]=await Promise.all([
      prisma.order.count(),
      prisma.user.count({where:{role:"CUSTOMER"}}),
      prisma.product.count(),
      prisma.order.aggregate({where:{status:{in:["PAID","PROCESSING","COMPLETED"]}},_sum:{total:true}}),
    ]);
    metrics={orders,customers,products,revenue:Number(revenue._sum.total??0)};
  }catch(error){console.error("Admin dashboard metrics unavailable",error)}
  return <main className="wrap min-h-[65vh] py-12">
    <p className="eyebrow">JOE CONTROL ROOM</p>
    <h1 className="mt-2 font-display text-4xl font-bold">Admin overview</h1>
    <p className="mt-2 text-sm text-[#9299a8]">Manage catalog, pricing, store settings, offers, and testimonials from your database.</p>
    {metrics?<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[["Revenue",money(metrics.revenue)],["Orders",metrics.orders],["Customers",metrics.customers],["Products",metrics.products]].map(([name,value])=><div key={name} className="panel rounded-lg p-5"><p className="text-xs text-[#9299a8]">{name}</p><b className="mt-2 block font-display text-2xl">{value}</b></div>)}</div>:<div role="status" className="mt-6 rounded border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">Database not connected yet. Configure the Supabase DATABASE_URL and apply the migrations to enable the editor and dashboard data.</div>}
    <AdminContentEditor/>
    <div className="panel mt-8 rounded-lg p-6"><h2 className="font-display text-lg font-bold">Secure admin access</h2><p className="mt-2 text-sm leading-6 text-[#9ba3b0]">Only accounts with the ADMIN role can read or change site content. Configure your first admin with ADMIN_EMAIL and ADMIN_PASSWORD, then run the seed command. For advanced changes, use the Supabase SQL editor with a trusted database role.</p></div>
  </main>;
}

