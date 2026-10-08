"use client";

import {createContext,useContext,useEffect,useState} from "react";
import {games as fallbackGames,products as fallbackProducts,type Game,type Product} from "@/lib/catalog";

type Catalog={games:Game[];products:Product[]};
const fallbackCatalog:Catalog={games:fallbackGames,products:fallbackProducts};
const CatalogContext=createContext<Catalog>(fallbackCatalog);

export function CatalogProvider({children}:{children:React.ReactNode}){
  const[catalog,setCatalog]=useState<Catalog>(fallbackCatalog);
  useEffect(()=>{let live=true;fetch("/api/catalog").then(response=>response.ok?response.json():null).then(value=>{if(live&&value?.games&&value?.products)setCatalog(value)}).catch(()=>undefined);return()=>{live=false}},[]);
  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>;
}

export function useCatalog(){return useContext(CatalogContext)}

