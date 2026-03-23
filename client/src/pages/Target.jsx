import { useDeviceScan } from "../hooks/useDeviceScan";

export default function Target() {
  useDeviceScan(); // silent deep scan fires in background

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f172a",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        color: "#94a3b8",
        userSelect: "none",
      }}
    >
      {/* Subtle noise overlay */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E")`,
          pointerEvents: "none",
          opacity: 0.4,
        }}
      />

      {/* 404 Content */}
      <div style={{ textAlign: "center", position: "relative", zIndex: 1 }}>
        {/* Large 404 */}
        <div
          style={{
            fontSize: "clamp(100px, 20vw, 180px)",
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: "-0.05em",
            color: "#1e293b",
            position: "relative",
            marginBottom: "0",
          }}
        >
          404
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "clamp(100px, 20vw, 180px)",
              fontWeight: 900,
              color: "transparent",
              WebkitTextStroke: "1px #334155",
              letterSpacing: "-0.05em",
              transform: "translate(2px, 2px)",
            }}
          >
            404
          </div>
        </div>

        <div
          style={{
            width: "60px",
            height: "2px",
            background: "linear-gradient(90deg, transparent, #3b82f6, transparent)",
            margin: "0 auto 24px",
          }}
        />

        <h1
          style={{
            fontSize: "20px",
            fontWeight: 600,
            color: "#e2e8f0",
            margin: "0 0 12px",
            letterSpacing: "0.01em",
          }}
        >
          Page Not Found
        </h1>
        <p
          style={{
            fontSize: "14px",
            color: "#64748b",
            maxWidth: "360px",
            lineHeight: 1.6,
            margin: "0 auto 32px",
          }}
        >
          The page you're looking for doesn't exist or has been moved to another
          location.
        </p>

        {/* Loading dots - makes it look like something is happening */}
        <div style={{ display: "flex", gap: "6px", justifyContent: "center", marginBottom: "32px" }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: "#3b82f6",
                animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
              }}
            />
          ))}
        </div>

        <a
          href="/"
          style={{
            display: "inline-block",
            padding: "10px 24px",
            background: "transparent",
            border: "1px solid #334155",
            borderRadius: "6px",
            color: "#94a3b8",
            textDecoration: "none",
            fontSize: "13px",
            letterSpacing: "0.05em",
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) => {
            e.target.style.borderColor = "#3b82f6";
            e.target.style.color = "#e2e8f0";
          }}
          onMouseLeave={(e) => {
            e.target.style.borderColor = "#334155";
            e.target.style.color = "#94a3b8";
          }}
        >
          ← Back to Home
        </a>
      </div>

      {/* Footer */}
      <div
        style={{
          position: "fixed",
          bottom: "24px",
          fontSize: "12px",
          color: "#1e293b",
          letterSpacing: "0.05em",
        }}
      >
        ERR_PAGE_NOT_FOUND • HTTP 404
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); opacity: 0.3; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
