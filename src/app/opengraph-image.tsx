import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Travels — a personal travel journal";

export default function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#faf8f4",
          color: "#1a1714",
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            fontSize: 22,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#6b6259",
          }}
        >
          Travels
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            maxWidth: 980,
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 14,
              fontSize: 96,
              lineHeight: 1.04,
              fontWeight: 500,
            }}
          >
            <span>Slow stories from</span>
            <span style={{ color: "#b5663a", fontStyle: "italic" }}>
              far away.
            </span>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            color: "#6b6259",
            fontFamily: "sans-serif",
          }}
        >
          <span>A travel journal</span>
          <span>· trips · days · photographs ·</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
