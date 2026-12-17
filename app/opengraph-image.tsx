import { ImageResponse } from "next/og";

export const alt = "Inowo — Transparent Event Management on Stellar";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background:
            "linear-gradient(135deg, #020617 0%, #1e1b4b 55%, #4c1d95 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 28,
            color: "#c4b5fd",
            marginBottom: 28,
          }}
        >
          Built on Stellar · Powered by Soroban
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 76,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-3px",
          }}
        >
          <span>Transparent Event</span>
          <span>Management on Stellar</span>
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 32,
            fontSize: 30,
            color: "#cbd5e1",
          }}
        >
          Inowo — on-chain, auditable, open to anyone.
        </div>
      </div>
    ),
    size,
  );
}
