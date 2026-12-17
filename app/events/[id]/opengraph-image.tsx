import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { api, ApiError } from "../../../lib/api";
import { formatUsdc, percent } from "../../../lib/format";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const raw = (await params).id;
  if (!/^\d+$/.test(raw) || Number(raw) > 0xffff_ffff) notFound();
  const id = Number(raw);

  let event;
  try {
    event = await api.event(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#020617",
          color: "white",
          padding: 80,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#a78bfa" }}>Inowo</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 700 }}>{event.name}</div>
          <div style={{ display: "flex", fontSize: 30, color: "#94a3b8" }}>
            {percent(event.balance, event.funding_goal)}% funded · {formatUsdc(event.balance)} in escrow
          </div>
          <div
            style={{
              display: "flex",
              width: "100%",
              height: 16,
              borderRadius: 8,
              background: "#1e293b",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${Math.max(percent(event.balance, event.funding_goal), 2)}%`,
                height: "100%",
                background: "#8b5cf6",
              }}
            />
          </div>
        </div>
      </div>
    ),
    size
  );
}
