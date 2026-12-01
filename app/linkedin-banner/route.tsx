import { ImageResponse } from "next/og";
import { archivoFonts } from "@/lib/og-font";
import { HOME, PROFILE } from "@/lib/data";

export const size = { width: 1584, height: 396 };

const NAME = PROFILE.name;
const SCHOOL = PROFILE.school;
const OPEN = PROFILE.open;
const TAGLINE = HOME.lede;
const SITE = PROFILE.domain;

export async function GET() {
  const fonts = await archivoFonts([
    { text: NAME, weight: 800, stretch: 120 },
    { text: SCHOOL, weight: 700, stretch: 112 },
    { text: `${OPEN}${TAGLINE}${SITE}`, weight: 500, stretch: 100 },
  ]);
  const family = (stretch: number) => (fonts.some((font) => font.name === `Archivo${stretch}`) ? `Archivo${stretch}` : "sans-serif");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          backgroundColor: "#e9f2fb",
          backgroundImage:
            "linear-gradient(180deg, #dcecfb 0%, #e9f2fb 45%, #f4f9ff 100%), radial-gradient(circle at 10% 20%, rgba(56,150,235,0.30), transparent 50%), radial-gradient(circle at 88% 0%, rgba(255,255,255,0.95), transparent 45%), radial-gradient(circle at 62% 120%, rgba(103,200,240,0.28), transparent 55%)",
          color: "#14304a",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginLeft: 560,
            padding: "34px 44px",
            borderRadius: 28,
            border: "1px solid rgba(15,23,42,0.10)",
            background: "rgba(255,255,255,0.55)",
            boxShadow: "0 18px 48px rgba(30,80,150,0.14)",
          }}
        >
          <div style={{ display: "flex", fontFamily: family(120), fontSize: 68, fontWeight: 800, letterSpacing: -2, lineHeight: 1 }}>
            {NAME}
          </div>
          <div style={{ display: "flex", marginTop: 14, fontFamily: family(112), fontSize: 30, fontWeight: 700, color: "#14304a" }}>
            {SCHOOL}
          </div>
          <div style={{ display: "flex", alignItems: "center", marginTop: 12 }}>
            <div style={{ width: 11, height: 11, borderRadius: 999, background: "#10b981", marginRight: 12 }} />
            <div style={{ display: "flex", fontFamily: family(100), fontSize: 24, fontWeight: 500, color: "#047857" }}>
              {OPEN}
            </div>
          </div>
          <div style={{ display: "flex", marginTop: 8, fontFamily: family(100), fontSize: 24, fontWeight: 500, color: "#29445f" }}>
            {TAGLINE}
          </div>
          <div style={{ display: "flex", marginTop: 14, fontFamily: family(100), fontSize: 20, fontWeight: 500, color: "#0369a1" }}>
            {SITE}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
