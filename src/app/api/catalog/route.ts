import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
function first<T>(value: T | T[] | null): T | null { return Array.isArray(value) ? value[0] ?? null : value; }

export async function GET() {
  try {
    const supabase = await createClient();
    const [categoryResult, gameResult, productResult, offerResult] = await Promise.all([
      supabase.from("categories").select("id,name,slug,description,image_url,icon,sort_order").eq("is_active", true).order("sort_order").order("name"),
      supabase.from("games").select("id,name,slug,description,cover_url,platform,is_featured,sort_order,categories(name,slug)").eq("is_active", true).order("sort_order").order("name"),
      supabase.from("products").select("id,name,slug,description,currency_amount,price,compare_at_price,image_url,region,platform,game_id,category_id,games!inner(name,slug,platform,cover_url),categories(name,slug)").eq("is_active", true).order("created_at", { ascending: false }),
      supabase.from("active_offers").select("id,title,description,image_url,discount_type,discount_value,product_id,game_id,category_id,starts_at,ends_at,sort_order").order("sort_order").order("ends_at"),
    ]);
    const error = categoryResult.error ?? gameResult.error ?? productResult.error ?? offerResult.error;
    if (error) throw error;
    const games = (gameResult.data ?? []).map((game) => ({
      slug: game.slug, name: game.name, category: first(game.categories)?.name ?? "Games",
      platforms: game.platform, products: 0, color: "#c5ff4a", art: game.cover_url ?? "",
      popular: game.is_featured,
    }));
    const products = (productResult.data ?? []).map((product) => {
      const game = first(product.games);
      const category = first(product.categories);
      return {
      id: product.id, gameId: product.game_id, categoryId: product.category_id, slug: product.slug, game: game?.slug ?? "", title: product.name,
      amount: product.currency_amount, price: Number(product.price),
      oldPrice: product.compare_at_price ? Number(product.compare_at_price) : undefined,
      image: product.image_url ?? game?.cover_url ?? "", badge: "", tag: "INSTANT DELIVERY",
      category: category?.name ?? "",
    }});
    const productCounts = new Map<string, number>();
    for (const product of products) productCounts.set(product.game, (productCounts.get(product.game) ?? 0) + 1);
    for (const game of games) game.products = productCounts.get(game.slug) ?? 0;
    return NextResponse.json({ categories: categoryResult.data ?? [], games, products, offers: offerResult.data ?? [] }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load Supabase catalog", error);
    return NextResponse.json({ error: "The catalog is unavailable. Configure Supabase and apply its migration." }, { status: 503 });
  }
}
