import { ImageResponse } from "next/og";

export const alt = "Lumen · Papelería y artículos de escritorio";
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
          padding: 80,
          background: "#faf7f2",
          color: "#1c1917",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: "#78716c" }}>
          PAPELERÍA Y ARTÍCULOS DE ESCRITORIO
        </div>
        <div style={{ display: "flex", fontSize: 160, fontWeight: 700, letterSpacing: -4 }}>
          Lumen<span style={{ color: "#1f3a5f" }}>.</span>
        </div>
        <div style={{ display: "flex", fontSize: 38, color: "#57534e" }}>
          Cuadernos, plumas, material de arte y accesorios de escritorio.
        </div>
      </div>
    ),
    size,
  );
}