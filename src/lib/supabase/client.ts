"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "./config";

export function createSupabaseBrowserClient() {
  const config = getSupabasePublicConfig();
  if (!config) {
    throw new Error("Supabase n'est pas configuré sur cet environnement.");
  }
  return createBrowserClient(config.url, config.anonKey);
}
