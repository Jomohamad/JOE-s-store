import {prisma} from "@/lib/prisma";

export const defaultSiteSettings={
  storeName:"JOE's Store",
  description:"Instant game credits, currency, and digital top-ups built for gamers.",
  supportEmail:"support@example.com",
  heroBadge:"THE NEXT LEVEL STARTS HERE",
  heroTitle:"Power up",
  heroHighlight:"your game.",
  heroDescription:"Instant game credits, currency, and digital top-ups built for gamers who play to win.",
  heroImage:"photo-1542751371-adc38448a05e",
};

export type SiteSettings=typeof defaultSiteSettings;

export async function getSiteSettings():Promise<SiteSettings>{
  try{
    const settings=await prisma.storeSettings.findUnique({where:{id:"default"}});
    if(!settings)return defaultSiteSettings;
    return{
      storeName:settings.storeName,
      description:settings.description,
      supportEmail:settings.supportEmail,
      heroBadge:settings.heroBadge,
      heroTitle:settings.heroTitle,
      heroHighlight:settings.heroHighlight,
      heroDescription:settings.heroDescription,
      heroImage:settings.heroImage,
    };
  }catch(error){
    console.warn("Site settings unavailable; using defaults.",error instanceof Error?error.message:"Database error");
    return defaultSiteSettings;
  }
}

