import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Enable Cloudflare bindings in local dev (only runs during `next dev`)
if (process.env.NODE_ENV === "development") {
  initOpenNextCloudflareForDev();
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  async redirects() {
    return [
      // The agent manual was renamed from skill.md — keep old links/integrations working.
      { source: "/skill.md", destination: "/Agent.md", permanent: true },
    ];
  },
};

export default nextConfig;
