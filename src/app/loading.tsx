import React from "react";
import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(at 12% 8%, rgba(154, 68, 34, 0.52) 0px, transparent 48%), radial-gradient(at 88% 18%, rgba(45, 92, 108, 0.55) 0px, transparent 48%), radial-gradient(at 22% 82%, rgba(16, 62, 74, 0.65) 0px, transparent 52%), radial-gradient(at 85% 88%, rgba(28, 48, 38, 0.6) 0px, transparent 50%), #0a1015",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          padding: "28px 36px",
          borderRadius: 24,
          background: "rgba(0, 0, 0, 0.28)",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          backdropFilter: "saturate(180%) blur(32px)",
          WebkitBackdropFilter: "saturate(180%) blur(32px)",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.16)",
        }}
      >
        <Loader2 className="animate-spin" style={{ width: 28, height: 28, color: "#7dd3fc" }} />
        <span style={{ fontSize: 13, color: "rgba(255, 255, 255, 0.72)", fontWeight: 500 }}>
          Loading workspace…
        </span>
      </div>
    </div>
  );
}
