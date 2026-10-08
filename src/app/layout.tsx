import type {Metadata} from "next";
import "./globals.css";
import {StoreShell} from "@/components/storefront";
import {getSiteSettings} from "@/lib/site-settings.server";
import {Analytics} from "@vercel/analytics/next";

export const dynamic="force-dynamic";

export async function generateMetadata():Promise<Metadata>{
  const settings=await getSiteSettings();
  const title=`${settings.storeName} — Power up your game`;
  return{
    title:{default:title,template:`%s · ${settings.storeName}`},
    description:settings.description,
    metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL??"http://localhost:3000"),
    openGraph:{type:"website",siteName:settings.storeName,title,description:settings.description},
    twitter:{card:"summary_large_image"},
    robots:{index:true,follow:true},
  };
}

export default async function RootLayout({children}:{children:React.ReactNode}){
  const settings=await getSiteSettings();
  return <html lang="en"><body><StoreShell settings={settings}>{children}</StoreShell><Analytics /></body></html>;
}
