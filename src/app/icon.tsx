import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#b5663a",
          color: "#faf8f4",
          fontSize: 22,
          fontFamily: "serif",
          fontWeight: 600,
        }}
      >
        t
      </div>
    ),
    { ...size }
  );
}
