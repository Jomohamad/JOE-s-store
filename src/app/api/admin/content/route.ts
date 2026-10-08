import {NextRequest,NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {z} from "zod";
import {authOptions} from "@/lib/auth-options";
import {prisma} from "@/lib/prisma";
import {defaultSiteSettings} from "@/lib/site-settings";

const slug=z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const gameSchema=z.object({slug,name:z.string().trim().min(2).max(100),category:z.string().trim().min(2).max(80),platforms:z.string().trim().min(2).max(100),description:z.string().max(2000).default(""),image:z.string().max(500).nullable().optional(),featured:z.boolean().default(false),active:z.boolean().default(true)});
const productSchema=z.object({slug,name:z.string().trim().min(2).max(120),gameId:z.string().min(1),amount:z.string().trim().min(1).max(100),description:z.string().max(2000).default(""),price:z.coerce.number().positive().max(100000),compareAt:z.coerce.number().positive().max(100000).nullable().optional(),stock:z.coerce.number().int().min(0).default(999),region:z.string().trim().min(1).max(80).default("Global"),platform:z.string().trim().min(1).max(80).default("All platforms"),active:z.boolean().default(true)});
const testimonialSchema=z.object({id:z.string().optional(),name:z.string().trim().min(2).max(100),role:z.string().trim().min(2).max(100),quote:z.string().trim().min(4).max(1000),rating:z.coerce.number().int().min(1).max(5).default(5),active:z.boolean().default(true)});
const couponSchema=z.object({code:z.string().trim().min(3).max(40).transform(v=>v.toUpperCase()),type:z.string().trim().min(1).max(40),value:z.coerce.number().positive().max(100000),minimum:z.coerce.number().positive().nullable().optional(),maxDiscount:z.coerce.number().positive().nullable().optional(),expiresAt:z.coerce.date().nullable().optional(),usageLimit:z.coerce.number().int().positive().nullable().optional(),uses:z.coerce.number().int().min(0).default(0),active:z.boolean().default(true)});
const settingsSchema=z.object({storeName:z.string().trim().min(2).max(80),description:z.string().trim().min(5).max(240),supportEmail:z.email().max(254),heroBadge:z.string().trim().min(2).max(100),heroTitle:z.string().trim().min(2).max(80),heroHighlight:z.string().trim().min(2).max(80),heroDescription:z.string().trim().min(5).max(300),heroImage:z.string().trim().min(3).max(500)});
const changeSchema=z.discriminatedUnion("entity",[
  z.object({entity:z.literal("game"),data:gameSchema}),
  z.object({entity:z.literal("product"),data:productSchema}),
  z.object({entity:z.literal("testimonial"),data:testimonialSchema}),
  z.object({entity:z.literal("coupon"),data:couponSchema}),
  z.object({entity:z.literal("settings"),data:settingsSchema}),
]);

async function isAdmin(){const session=await getServerSession(authOptions);return session?.user?.role==="ADMIN"}

export async function GET(){
  if(!await isAdmin())return NextResponse.json({error:"Admin access required."},{status:403});
  try{
    const[games,products,testimonials,coupons,settings]=await Promise.all([
      prisma.game.findMany({orderBy:{name:"asc"}}),
      prisma.product.findMany({orderBy:{name:"asc"}}),
      prisma.testimonial.findMany({orderBy:{name:"asc"}}),
      prisma.coupon.findMany({orderBy:{code:"asc"}}),
      prisma.storeSettings.findUnique({where:{id:"default"}}),
    ]);
    return NextResponse.json({games,products:products.map(p=>({...p,price:Number(p.price),compareAt:p.compareAt?Number(p.compareAt):null})),testimonials,coupons:coupons.map(c=>({...c,value:Number(c.value),minimum:c.minimum?Number(c.minimum):null,maxDiscount:c.maxDiscount?Number(c.maxDiscount):null})),settings:settings??defaultSiteSettings});
  }catch(error){console.error("Could not load admin content",error);return NextResponse.json({error:"Could not load database content. Check the Supabase connection and apply migrations."},{status:503})}
}

export async function POST(req:NextRequest){
  if(!await isAdmin())return NextResponse.json({error:"Admin access required."},{status:403});
  const parsed=changeSchema.safeParse(await req.json().catch(()=>null));
  if(!parsed.success)return NextResponse.json({error:parsed.error.issues[0]?.message??"Invalid content."},{status:400});
  try{
    const{entity,data}=parsed.data;
    if(entity==="game"){
      const saved=await prisma.game.upsert({where:{slug:data.slug},create:data,update:data});
      return NextResponse.json({ok:true,id:saved.id});
    }
    if(entity==="product"){
      const saved=await prisma.product.upsert({where:{slug:data.slug},create:data,update:data});
      return NextResponse.json({ok:true,id:saved.id});
    }
    if(entity==="testimonial"){
      const{id,...values}=data;
      const saved=id?await prisma.testimonial.update({where:{id},data:values}):await prisma.testimonial.create({data:values});
      return NextResponse.json({ok:true,id:saved.id});
    }
    if(entity==="coupon"){
      await prisma.coupon.upsert({where:{code:data.code},create:data,update:data});
      return NextResponse.json({ok:true});
    }
    await prisma.storeSettings.upsert({where:{id:"default"},create:{id:"default",...data},update:data});
    return NextResponse.json({ok:true});
  }catch(error){
    console.error("Could not save admin content",error);
    const code=typeof error==="object"&&error!==null&&"code" in error?String(error.code):"";
    if(code==="P2002")return NextResponse.json({error:"That slug, product, or coupon code is already in use."},{status:409});
    if(code==="P2003")return NextResponse.json({error:"Choose a game that exists in the database before saving this product."},{status:400});
    return NextResponse.json({error:"Could not save this change. Check the values and database connection."},{status:503});
  }
}

