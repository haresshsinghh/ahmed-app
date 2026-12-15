"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export type ShopBrand = {
  name: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  isPlatform: boolean;
};

// Platform (Guppshup) branding — super admin aur login page ke liye
export const PLATFORM_BRAND: ShopBrand = {
  name: "Guppshup",
  logoUrl: "",
  primaryColor: "#7047EB",
  secondaryColor: "#3B82F6",
  isPlatform: true,
};

/**
 * Admin panel ke liye branding:
 * - super_admin  → Guppshup platform branding
 * - shop_admin   → uski apni shop ki branding (/api/shop se)
 */
export function useShopBranding(): ShopBrand {
  const { data: session } = useSession();
  const [brand, setBrand] = useState<ShopBrand>(PLATFORM_BRAND);

  useEffect(() => {
    const user = session?.user as any;
    if (!user) return;

    if (user.role !== "shop_admin" || !user.shopId) {
      setBrand(PLATFORM_BRAND);
      return;
    }

    let cancelled = false;
    fetch("/api/shop")
      .then((r) => (r.ok ? r.json() : null))
      .then((shop: any) => {
        if (cancelled || !shop) return;
        setBrand({
          name: shop.name || "My Shop",
          logoUrl: shop.logo_url || "",
          primaryColor: shop.primary_color || PLATFORM_BRAND.primaryColor,
          secondaryColor: shop.secondary_color || PLATFORM_BRAND.secondaryColor,
          isPlatform: false,
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [session?.user]);

  return brand;
}
