import { createClient } from "@/lib/supabase/server";
import { defaultSiteSettings, type SiteSettings } from "@/lib/site-settings";

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const supabase = await createClient();
    const { data: settings, error } = await supabase.from("store_settings").select("*").eq("id", "default").maybeSingle();
    if (error) throw error;
    if (!settings) return defaultSiteSettings;
    return {
      storeName: settings.store_name,
      description: settings.description,
      supportEmail: settings.support_email,
      heroBadge: settings.hero_badge,
      heroTitle: settings.hero_title,
      heroHighlight: settings.hero_highlight,
      heroDescription: settings.hero_description,
      heroImage: settings.hero_image,
    };
  } catch (error) {
    console.warn("Site settings unavailable; using defaults.", error instanceof Error ? error.message : "Database error");
    return defaultSiteSettings;
  }
}
