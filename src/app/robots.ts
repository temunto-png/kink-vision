import type { MetadataRoute } from "next";
import { getServiceUrl } from "@/lib/shareUtils";

export default function robots(): MetadataRoute.Robots {
  const base = getServiceUrl();

  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
