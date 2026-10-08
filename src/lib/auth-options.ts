import type {NextAuthOptions} from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import {PrismaAdapter} from "@next-auth/prisma-adapter";
import bcrypt from "bcryptjs";
import {prisma} from "@/lib/prisma";

export const authOptions:NextAuthOptions={
  adapter:PrismaAdapter(prisma),
  session:{strategy:"jwt"},
  secret:process.env.NEXTAUTH_SECRET??process.env.AUTH_SECRET,
  providers:[
    ...(process.env.GOOGLE_CLIENT_ID&&process.env.GOOGLE_CLIENT_SECRET?[GoogleProvider({clientId:process.env.GOOGLE_CLIENT_ID,clientSecret:process.env.GOOGLE_CLIENT_SECRET,profile(profile){return{id:profile.sub,name:profile.name,email:profile.email?.toLowerCase()??null,image:profile.picture,role:"CUSTOMER"}}})]:[]),
    CredentialsProvider({name:"Email and password",credentials:{email:{label:"Email",type:"email"},password:{label:"Password",type:"password"}},async authorize(credentials){if(!credentials?.email||!credentials.password)return null;const user=await prisma.user.findUnique({where:{email:credentials.email.toLowerCase()}});if(!user?.passwordHash||!(await bcrypt.compare(credentials.password,user.passwordHash)))return null;return{id:user.id,email:user.email,name:user.name,role:user.role}}})
  ],
  callbacks:{
    async jwt({token,user}){if(user){token.sub=user.id;token.role=(user as typeof user & {role?:string}).role??"CUSTOMER"}return token},
    async session({session,token}){if(session.user&&token.sub){session.user.id=token.sub;session.user.role=token.role??"CUSTOMER"}return session}
  },
  pages:{signIn:"/login"}
};

