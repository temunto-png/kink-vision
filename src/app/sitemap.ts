import type { MetadataRoute } from "next";
import { getServiceUrl } from "@/lib/shareUtils";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getServiceUrl();
  const now = new Date();

  return ["", "/legal/terms", "/legal/privacy", "/legal/disclaimer"].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.6,
  }));
}
