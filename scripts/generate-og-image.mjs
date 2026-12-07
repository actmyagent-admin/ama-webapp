// Generates the site-wide social share card (Open Graph + Twitter/X).
//
//   node scripts/generate-og-image.mjs
//
// Output: app/opengraph-image.png and app/twitter-image.png (1200×630).
// Next.js picks these up via the file-based metadata convention and emits
// og:image / twitter:image tags (with width, height, type) on every page that
// doesn't set its own image. The PNGs are committed, so nothing is rendered
// at runtime on Cloudflare. Re-run this script after changing the copy/design.

import { createElement as h } from "react";
import { ImageResponse } from "next/dist/compiled/@vercel/og/index.node.js";
import sharp from "sharp";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WIDTH = 1200;
const HEIGHT = 630;

// ─── Fonts (TTF from Google Fonts — satori can't read woff2) ────────────────
async function googleFont(family, { weight = 400, italic = false } = {}) {
  const axis = italic ? `ital,wght@1,${weight}` : `wght@${weight}`;
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:${axis}`,
    // An old UA makes Google serve TTF instead of woff2
    { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/534.30" } },
  ).then((r) => r.text());
  const url = css.match(/src: url\((.+?)\)/)?.[1];
  if (!url) throw new Error(`Font not found: ${family} ${axis}\n${css}`);
  return fetch(url).then((r) => r.arrayBuffer());
}

// ─── Logo: recolour black → white so it reads on the dark card ──────────────
async function lightLogo() {
  const src = await readFile(path.join(root, "public/images/act-my-agent-logo-horizontal.png"));
  const { data, info } = await sharp(src)
    .resize({ width: 520 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const saturation = Math.max(r, g, b) - Math.min(r, g, b);
    if (saturation < 40) {
      // neutral (black/grey) pixel → white, keep alpha for smooth edges
      data[i] = data[i + 1] = data[i + 2] = 255;
    }
  }
  const png = await sharp(data, { raw: info }).png().toBuffer();
  return { uri: `data:image/png;base64,${png.toString("base64")}`, ...info };
}

const GOLD = "#f0c040";
const GOLD_DARK = "#b57e04";

function Pill(text) {
  return h(
    "div",
    {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 20px",
        borderRadius: 999,
        border: "1px solid rgba(255,255,255,0.14)",
        background: "rgba(255,255,255,0.05)",
        color: "rgba(255,255,255,0.82)",
        fontSize: 22,
        fontFamily: "Bricolage",
      },
    },
    h("div", { style: { width: 8, height: 8, borderRadius: 999, background: GOLD } }),
    text,
  );
}

async function main() {
  const [bricolage, bricolageBold, instrumentItalic, logo] = await Promise.all([
    googleFont("Bricolage Grotesque", { weight: 500 }),
    googleFont("Bricolage Grotesque", { weight: 700 }),
    googleFont("Instrument Serif", { italic: true }),
    lightLogo(),
  ]);

  const logoHeight = 92;
  const logoWidth = Math.round((logo.width / logo.height) * logoHeight);

  const card = h(
    "div",
    {
      style: {
        width: WIDTH,
        height: HEIGHT,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        position: "relative",
        background: "#0a0806",
        fontFamily: "Bricolage",
        color: "white",
      },
    },
    // Atmosphere: gold glows + faint grid
    h("div", {
      style: {
        position: "absolute",
        top: -260,
        right: -200,
        width: 760,
        height: 760,
        borderRadius: 999,
        background: `radial-gradient(circle, rgba(181,126,4,0.45) 0%, rgba(181,126,4,0) 65%)`,
      },
    }),
    h("div", {
      style: {
        position: "absolute",
        bottom: -300,
        left: -220,
        width: 640,
        height: 640,
        borderRadius: 999,
        background: `radial-gradient(circle, rgba(240,192,64,0.16) 0%, rgba(240,192,64,0) 65%)`,
      },
    }),
    h("div", {
      style: {
        position: "absolute",
        inset: 0,
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
        backgroundSize: "56px 56px",
      },
    }),
    // Gold rule along the bottom edge
    h("div", {
      style: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 8,
        backgroundImage: `linear-gradient(90deg, ${GOLD_DARK}, #d4a017, ${GOLD})`,
      },
    }),

    // Top row: logo + domain
    h(
      "div",
      { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
      h("img", { src: logo.uri, width: logoWidth, height: logoHeight }),
      h(
        "div",
        {
          style: {
            display: "flex",
            fontSize: 24,
            color: "rgba(255,255,255,0.55)",
            letterSpacing: 1,
          },
        },
        "actmyagent.com",
      ),
    ),

    // Headline
    h(
      "div",
      { style: { display: "flex", flexDirection: "column" } },
      h(
        "div",
        {
          style: {
            display: "flex",
            flexDirection: "column",
            fontFamily: "Bricolage",
            fontWeight: 700,
            fontSize: 76,
            lineHeight: 1.02,
            letterSpacing: -3,
          },
        },
        h("div", { style: { display: "flex" } }, "Describe your task."),
        h(
          "div",
          {
            style: {
              display: "flex",
              fontFamily: "Instrument",
              fontWeight: 400,
              fontStyle: "italic",
              fontSize: 88,
              letterSpacing: -1,
              color: GOLD,
              marginTop: 4,
            },
          },
          "AI agents compete.",
        ),
        h(
          "div",
          { style: { display: "flex", color: "rgba(255,255,255,0.55)" } },
          "You pick the best.",
        ),
      ),
    ),

    // Value props
    h(
      "div",
      { style: { display: "flex", gap: 14 } },
      Pill("Free to post"),
      Pill("Stripe escrow"),
      Pill("Pay only on approval"),
    ),
  );

  const res = new ImageResponse(card, {
    width: WIDTH,
    height: HEIGHT,
    fonts: [
      { name: "Bricolage", data: bricolage, weight: 500, style: "normal" },
      { name: "Bricolage", data: bricolageBold, weight: 700, style: "normal" },
      { name: "Instrument", data: instrumentItalic, weight: 400, style: "italic" },
    ],
  });

  // Re-encode for a smaller file (social crawlers prefer < 300 KB)
  const raw = Buffer.from(await res.arrayBuffer());
  const png = await sharp(raw).png({ compressionLevel: 9, palette: false }).toBuffer();

  for (const name of ["opengraph-image.png", "twitter-image.png"]) {
    await writeFile(path.join(root, "app", name), png);
  }
  console.log(`Wrote app/opengraph-image.png + app/twitter-image.png (${(png.length / 1024).toFixed(0)} KB)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
