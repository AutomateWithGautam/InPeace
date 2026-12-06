import { ImageResponse } from "next/og";

// The preview card shown when a Reliefy link is shared (WhatsApp, LinkedIn, X…).
export const alt = "Reliefy: online therapy, wherever you are";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #f3f7f1 0%, #e3eedf 55%, #cfe2cc 100%)",
          color: "#1e2d2a",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 18,
              background: "#24382e",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              fontWeight: 700,
            }}
          >
            R
          </div>
          <div style={{ fontSize: 36, fontWeight: 700, letterSpacing: -0.5 }}>Reliefy</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1.5, maxWidth: 900 }}>
            A gentler way to feel supported, at your pace.
          </div>
          <div style={{ fontSize: 30, color: "#3d4f4c", maxWidth: 900 }}>
            Private sessions with licensed therapists on Google Meet, daily check-ins and habits between sessions.
          </div>
        </div>
        <div style={{ fontSize: 26, color: "#24382e", fontWeight: 600 }}>reliefy.life</div>
      </div>
    ),
    size
  );
}
