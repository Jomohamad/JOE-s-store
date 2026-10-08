import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getPaymentProvider } from "@/server/payments";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const schema = z.object({ items: z.array(z.string().min(1)).min(1).max(50) });
export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Add products to your cart before checkout." }, { status: 400 });
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Sign in before placing an order." }, { status: 401 });
    const counts = new Map<string, number>();
    parsed.data.items.forEach((slug) => counts.set(slug, (counts.get(slug) ?? 0) + 1));
    const cart = JSON.stringify([...counts].map(([slug, quantity]) => ({ slug, quantity })));
    const result = await prisma.$queryRaw<Array<{ id: string; subtotal: Prisma.Decimal; discount: Prisma.Decimal; total: Prisma.Decimal }>>(Prisma.sql`
      with requested as (
        select entry.slug, entry.quantity
        from jsonb_to_recordset(${cart}::jsonb) as entry(slug text, quantity integer)
        where entry.quantity between 1 and 50
      ), priced as (
        select p.id, p.name, p.slug, p.price, requested.quantity, best.offer_id,
          coalesce(best.amount, 0)::numeric(10,2) as discount_per_unit
        from requested
        join public.products p on p.slug = requested.slug and p.is_active
        left join lateral (
          select o.id as offer_id,
            least(p.price, case when o.discount_type = 'percentage' then p.price * o.discount_value / 100 else o.discount_value end) as amount
          from public.offers o
          where o.is_active and o.starts_at <= now() and o.ends_at >= now()
            and (o.product_id = p.id or o.game_id = p.game_id or o.category_id = p.category_id)
          order by amount desc, o.sort_order, o.ends_at
          limit 1
        ) best on true
      ), totals as (
        select (select count(*) from requested) as requested_count,
          count(*) as product_count,
          coalesce(sum(priced.price * priced.quantity), 0)::numeric(10,2) as subtotal,
          coalesce(sum(priced.discount_per_unit * priced.quantity), 0)::numeric(10,2) as discount
        from priced
      ), created as (
        insert into public.orders (user_id, email, subtotal, discount, total)
        select ${user.id}::uuid, ${user.email}, subtotal, discount, subtotal - discount
        from totals where requested_count > 0 and requested_count = product_count
        returning id
      ), items_created as (
        insert into public.order_items (order_id, product_id, product_name, quantity, unit_price, offer_id)
        select created.id, priced.id, priced.name, priced.quantity,
          greatest(0, priced.price - priced.discount_per_unit)::numeric(10,2), priced.offer_id
        from created cross join priced
        returning 1 as inserted
      )
      select created.id::text, totals.subtotal, totals.discount, totals.subtotal - totals.discount as total
      from created cross join totals
    `);
    const order = result[0];
    if (!order?.id) throw new Error("Order creation did not return an id.");
    const amount = Number(order.total);
    const payment = await getPaymentProvider().createSession({ orderId: order.id, amount, currency: "USD", email: user.email ?? "" });
    return NextResponse.json({ orderId: order.id, provider: payment.provider, paymentReference: payment.reference, redirectUrl: payment.redirectUrl, subtotal: Number(order.subtotal), discount: Number(order.discount), total: amount }, { status: 201 });
  } catch (error) {
    console.error("Checkout initialization failed", error);
    return NextResponse.json({ error: "Checkout is temporarily unavailable. Please try again." }, { status: 503 });
  }
}
