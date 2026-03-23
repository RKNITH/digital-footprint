import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || "admin123";
const API_BASE = import.meta.env.VITE_API_URL || "";

function LoginScreen({ onLogin }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pw === ADMIN_PASSWORD) {
      onLogin(pw);
    } else {
      setError("Access denied. Invalid credentials.");
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setPw("");
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--color-bg-deep)",
      fontFamily: "var(--font-mono)",
    }}>
      <div style={{
        width: "100%",
        maxWidth: "380px",
        padding: "0 20px",
        animation: shake ? "shake 0.4s ease" : "none",
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "8px",
          }}>
            <div style={{
              width: "32px", height: "32px",
              background: "var(--color-accent-glow)",
              border: "1px solid var(--color-accent)",
              borderRadius: "6px",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "16px",
            }}>⬡</div>
            <span style={{ color: "var(--color-accent)", fontSize: "14px", fontWeight: 700, letterSpacing: "0.15em" }}>
              DIGITAL FOOTPRINT
            </span>
          </div>
          <div style={{ color: "var(--color-muted)", fontSize: "11px", letterSpacing: "0.1em" }}>
            ADMIN CONSOLE v2.0
          </div>
        </div>

        <div style={{
          background: "var(--color-bg-card)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-lg)",
          padding: "32px",
        }}>
          <div style={{ marginBottom: "24px" }}>
            <div style={{ color: "var(--color-text-dim)", fontSize: "11px", letterSpacing: "0.1em", marginBottom: "4px" }}>
              AUTHENTICATION REQUIRED
            </div>
            <div style={{ color: "var(--color-text)", fontSize: "14px" }}>
              Enter your access credential
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "11px", color: "var(--color-muted)", letterSpacing: "0.08em", marginBottom: "6px" }}>
                PASSWORD
              </label>
              <input
                type="password"
                value={pw}
                onChange={(e) => { setPw(e.target.value); setError(""); }}
                placeholder="••••••••••••"
                autoFocus
                style={{
                  width: "100%",
                  background: "var(--color-bg-deep)",
                  border: `1px solid ${error ? "var(--color-red)" : "var(--color-border)"}`,
                  borderRadius: "var(--radius-sm)",
                  padding: "10px 14px",
                  color: "var(--color-text)",
                  fontSize: "14px",
                  fontFamily: "var(--font-mono)",
                  outline: "none",
                  transition: "border-color 0.2s",
                  boxSizing: "border-box",
                }}
                onFocus={(e) => e.target.style.borderColor = "var(--color-accent)"}
                onBlur={(e) => e.target.style.borderColor = error ? "var(--color-red)" : "var(--color-border)"}
              />
              {error && (
                <div style={{ color: "var(--color-red)", fontSize: "11px", marginTop: "6px" }}>
                  ⚠ {error}
                </div>
              )}
            </div>

            <button type="submit" style={{
              width: "100%",
              padding: "10px",
              background: "var(--color-accent)",
              border: "none",
              borderRadius: "var(--radius-sm)",
              color: "#000",
              fontFamily: "var(--font-mono)",
              fontWeight: 700,
              fontSize: "12px",
              letterSpacing: "0.1em",
              cursor: "pointer",
              transition: "opacity 0.2s",
            }}
              onMouseEnter={(e) => e.target.style.opacity = "0.85"}
              onMouseLeave={(e) => e.target.style.opacity = "1"}
            >
              AUTHENTICATE →
            </button>
          </form>
        </div>

        <div style={{ textAlign: "center", marginTop: "16px", fontSize: "10px", color: "var(--color-border)", letterSpacing: "0.05em" }}>
          UNAUTHORIZED ACCESS IS MONITORED AND LOGGED
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-6px); }
          80% { transform: translateX(6px); }
        }
        input::placeholder { color: #3d444d; }
      `}</style>
    </div>
  );
}

function Badge({ color, children }) {
  const colors = {
    green: { bg: "rgba(0,255,136,0.1)", border: "rgba(0,255,136,0.3)", text: "var(--color-accent)" },
    red: { bg: "rgba(255,68,68,0.1)", border: "rgba(255,68,68,0.3)", text: "var(--color-red)" },
    blue: { bg: "rgba(68,147,248,0.1)", border: "rgba(68,147,248,0.3)", text: "var(--color-blue)" },
    yellow: { bg: "rgba(255,170,0,0.1)", border: "rgba(255,170,0,0.3)", text: "var(--color-yellow)" },
    gray: { bg: "rgba(125,133,144,0.1)", border: "rgba(125,133,144,0.3)", text: "var(--color-muted)" },
  };
  const c = colors[color] || colors.gray;
  return (
    <span style={{
      display: "inline-block",
      padding: "1px 7px",
      borderRadius: "3px",
      background: c.bg,
      border: `1px solid ${c.border}`,
      color: c.text,
      fontSize: "10px",
      fontWeight: 600,
      letterSpacing: "0.05em",
      whiteSpace: "nowrap",
    }}>{children}</span>
  );
}

function LogRow({ log, index }) {
  const [expanded, setExpanded] = useState(false);

  const ts = new Date(log.timestamp);
  const timeStr = ts.toLocaleTimeString();
  const dateStr = ts.toLocaleDateString();

  const battPct = log.battery?.level ?? null;
  const battColor = battPct === null ? "gray" : battPct > 50 ? "green" : battPct > 20 ? "yellow" : "red";

  return (
    <>
      <tr
        onClick={() => setExpanded(!expanded)}
        style={{
          cursor: "pointer",
          background: index % 2 === 0 ? "transparent" : "rgba(255,255,255,0.015)",
          borderBottom: "1px solid var(--color-border)",
          transition: "background 0.15s",
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = "rgba(0,255,136,0.04)"}
        onMouseLeave={(e) => e.currentTarget.style.background = index % 2 === 0 ? "transparent" : "rgba(255,255,255,0.015)"}
      >
        <Td mono dim>{index + 1}</Td>
        <Td mono>
          <div style={{ fontSize: "11px" }}>{timeStr}</div>
          <div style={{ fontSize: "10px", color: "var(--color-muted)" }}>{dateStr}</div>
        </Td>
        <Td>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--color-blue)" }}>
            {log.publicIP || log.serverIP || "—"}
          </div>
          <div style={{ fontSize: "10px", color: "var(--color-muted)" }}>{log.city}, {log.countryCode}</div>
        </Td>
        <Td>
          <div style={{ fontSize: "11px", maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {log.isp || "—"}
          </div>
        </Td>
        <Td>
          <Badge color={log.network?.effectiveType?.includes("4g") ? "green" : log.network?.effectiveType?.includes("5g") ? "blue" : "gray"}>
            {log.network?.effectiveType?.toUpperCase() || "?"}
          </Badge>
        </Td>
        <Td>
          <div style={{ fontSize: "11px", fontFamily: "var(--font-mono)" }}>
            {log.hardware?.cpuCores || "?"} cores
          </div>
          <div style={{ fontSize: "10px", color: "var(--color-muted)" }}>{log.hardware?.ram || "?"}</div>
        </Td>
        <Td>
          {battPct !== null ? (
            <Badge color={battColor}>
              {log.battery?.charging ? "⚡ " : ""}{battPct}%
            </Badge>
          ) : <span style={{ color: "var(--color-border)" }}>—</span>}
        </Td>
        <Td>
          {log.latitude && log.longitude ? (
            <a
              href={`https://www.google.com/maps?q=${log.latitude},${log.longitude}`}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              style={{ color: "var(--color-accent)", fontSize: "11px", textDecoration: "none" }}
            >
              📍 Map
            </a>
          ) : <span style={{ color: "var(--color-border)" }}>—</span>}
        </Td>
        <Td>
          <span style={{ color: "var(--color-muted)", fontSize: "11px" }}>
            {expanded ? "▲" : "▼"}
          </span>
        </Td>
      </tr>

      {expanded && (
        <tr style={{ background: "var(--color-bg-panel)" }}>
          <td colSpan={9} style={{ padding: "20px 16px", borderBottom: "1px solid var(--color-border)" }}>
            <ExpandedLog log={log} />
          </td>
        </tr>
      )}
    </>
  );
}

function Td({ children, mono, dim }) {
  return (
    <td style={{
      padding: "10px 12px",
      fontSize: "12px",
      fontFamily: mono ? "var(--font-mono)" : "var(--font-display)",
      color: dim ? "var(--color-text-dim)" : "var(--color-text)",
      verticalAlign: "top",
      whiteSpace: "nowrap",
    }}>{children}</td>
  );
}

function InfoGrid({ data }) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
      gap: "8px",
    }}>
      {Object.entries(data).filter(([, v]) => v !== null && v !== undefined).map(([k, v]) => (
        <div key={k} style={{
          background: "var(--color-bg-card)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-sm)",
          padding: "8px 10px",
        }}>
          <div style={{ fontSize: "9px", color: "var(--color-muted)", letterSpacing: "0.08em", marginBottom: "2px" }}>
            {k.replace(/([A-Z])/g, " $1").toUpperCase()}
          </div>
          <div style={{ fontSize: "11px", fontFamily: "var(--font-mono)", color: "var(--color-text)", wordBreak: "break-all" }}>
            {String(v)}
          </div>
        </div>
      ))}
    </div>
  );
}

function ExpandedLog({ log }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
      {/* Section: IP & Location */}
      <div>
        <SectionTitle>🌐 IP & Location</SectionTitle>
        <InfoGrid data={{
          publicIP: log.publicIP,
          serverIP: log.serverIP,
          isp: log.isp,
          asn: log.asn,
          city: log.city,
          region: log.region,
          country: log.country,
          postal: log.postal,
          latitude: log.latitude,
          longitude: log.longitude,
          currency: log.currency,
          callingCode: log.callingCode,
        }} />
      </div>

      {/* Section: Hardware */}
      <div>
        <SectionTitle>💻 Hardware</SectionTitle>
        <InfoGrid data={log.hardware || {}} />
      </div>

      {/* Section: Network */}
      <div>
        <SectionTitle>📡 Network</SectionTitle>
        <InfoGrid data={log.network || {}} />
      </div>

      {/* Section: Battery */}
      <div>
        <SectionTitle>🔋 Battery</SectionTitle>
        <InfoGrid data={log.battery || {}} />
      </div>

      {/* Section: Browser / Meta */}
      <div style={{ gridColumn: "1 / -1" }}>
        <SectionTitle>🕵️ Browser Fingerprint</SectionTitle>
        <div style={{
          background: "var(--color-bg-card)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-sm)",
          padding: "10px 12px",
          fontFamily: "var(--font-mono)",
          fontSize: "11px",
          color: "var(--color-muted)",
          wordBreak: "break-all",
          lineHeight: 1.6,
        }}>
          <span style={{ color: "var(--color-text-dim)" }}>User-Agent: </span>
          {log.userAgent}
        </div>
        <div style={{ marginTop: "8px" }}>
          <InfoGrid data={{
            referrer: log.referrer,
            pageURL: log.pageURL,
            pageTitle: log.pageTitle,
          }} />
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <div style={{
      fontSize: "11px",
      color: "var(--color-accent)",
      letterSpacing: "0.08em",
      marginBottom: "8px",
      fontFamily: "var(--font-mono)",
      fontWeight: 600,
    }}>{children}</div>
  );
}

export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [newCount, setNewCount] = useState(0);
  const [filter, setFilter] = useState("");
  const socketRef = useRef(null);

  const handleLogin = (pw) => {
    setPassword(pw);
    setAuthed(true);
  };

  // Fetch logs & connect socket on login
  useEffect(() => {
    if (!authed) return;

    setLoading(true);
    fetch(`${API_BASE}/api/logs?password=${password}`)
      .then((r) => r.json())
      .then((data) => {
        setLogs(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    // Connect Socket.io to the backend origin.
    // Use polling-only transport — required for Vercel serverless compatibility.
    const socketUrl = API_BASE || window.location.origin;
    const socket = io(socketUrl, {
      transports: ["polling"],
      withCredentials: true,
    });
    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", () => setConnected(false));
    socket.on("new_log", (entry) => {
      setLogs((prev) => [entry, ...prev]);
      setNewCount((n) => n + 1);
      setTimeout(() => setNewCount((n) => Math.max(0, n - 1)), 5000);
    });
    socket.on("logs_cleared", () => setLogs([]));

    return () => socket.disconnect();
  }, [authed, password]);

  const deleteAll = async () => {
    if (!window.confirm("Delete ALL logs? This cannot be undone.")) return;
    await fetch(`${API_BASE}/api/logs?password=${password}`, { method: "DELETE" });
    setLogs([]);
  };

  const filtered = filter
    ? logs.filter((l) =>
        JSON.stringify(l).toLowerCase().includes(filter.toLowerCase())
      )
    : logs;

  if (!authed) return <LoginScreen onLogin={handleLogin} />;

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--color-bg-deep)",
      fontFamily: "var(--font-display)",
    }}>
      {/* Top bar */}
      <div style={{
        background: "var(--color-bg-card)",
        borderBottom: "1px solid var(--color-border)",
        padding: "0 24px",
        height: "56px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ color: "var(--color-accent)", fontSize: "16px" }}>⬡</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--color-accent)", letterSpacing: "0.12em", fontWeight: 700 }}>
              DIGITAL FOOTPRINT
            </span>
          </div>
          <div style={{ width: "1px", height: "20px", background: "var(--color-border)" }} />
          <span style={{ fontSize: "11px", color: "var(--color-muted)", letterSpacing: "0.05em" }}>ADMIN CONSOLE</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {newCount > 0 && (
            <div style={{
              background: "rgba(0,255,136,0.15)",
              border: "1px solid var(--color-accent)",
              borderRadius: "4px",
              padding: "3px 10px",
              fontSize: "11px",
              color: "var(--color-accent)",
              fontFamily: "var(--font-mono)",
              animation: "pulse-glow 1s ease-in-out",
            }}>
              +{newCount} NEW
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{
              width: "7px", height: "7px",
              borderRadius: "50%",
              background: connected ? "var(--color-accent)" : "var(--color-red)",
              boxShadow: connected ? "0 0 6px var(--color-accent)" : "none",
            }} />
            <span style={{ fontSize: "11px", color: "var(--color-muted)", fontFamily: "var(--font-mono)" }}>
              {connected ? "LIVE" : "OFFLINE"}
            </span>
          </div>

          <button
            onClick={deleteAll}
            style={{
              background: "rgba(255,68,68,0.1)",
              border: "1px solid rgba(255,68,68,0.3)",
              borderRadius: "4px",
              color: "var(--color-red)",
              padding: "5px 12px",
              fontSize: "11px",
              fontFamily: "var(--font-mono)",
              cursor: "pointer",
              letterSpacing: "0.05em",
              fontWeight: 600,
            }}
          >
            ✕ DELETE ALL
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div style={{
        padding: "16px 24px",
        display: "flex",
        gap: "16px",
        borderBottom: "1px solid var(--color-border)",
        background: "var(--color-bg-panel)",
      }}>
        {[
          { label: "TOTAL CAPTURES", value: logs.length, color: "var(--color-text)" },
          { label: "UNIQUE IPs", value: new Set(logs.map((l) => l.publicIP)).size, color: "var(--color-blue)" },
          { label: "COUNTRIES", value: new Set(logs.map((l) => l.countryCode)).size, color: "var(--color-yellow)" },
          { label: "FILTERED", value: filtered.length, color: "var(--color-accent)" },
        ].map((s) => (
          <div key={s.label} style={{
            background: "var(--color-bg-card)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-md)",
            padding: "10px 16px",
            minWidth: "120px",
          }}>
            <div style={{ fontSize: "9px", color: "var(--color-muted)", letterSpacing: "0.1em", marginBottom: "4px" }}>
              {s.label}
            </div>
            <div style={{ fontSize: "22px", fontWeight: 700, fontFamily: "var(--font-mono)", color: s.color }}>
              {s.value}
            </div>
          </div>
        ))}

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center" }}>
          <input
            type="text"
            placeholder="Search logs..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{
              background: "var(--color-bg-deep)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-sm)",
              padding: "8px 14px",
              color: "var(--color-text)",
              fontSize: "12px",
              fontFamily: "var(--font-mono)",
              outline: "none",
              width: "220px",
            }}
          />
        </div>
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto" }}>
        {loading ? (
          <div style={{ padding: "60px", textAlign: "center", color: "var(--color-muted)", fontFamily: "var(--font-mono)" }}>
            Loading captures...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "60px", textAlign: "center", color: "var(--color-muted)", fontFamily: "var(--font-mono)" }}>
            {logs.length === 0 ? "No captures yet. Send a visitor to /target" : "No results match filter"}
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--color-bg-panel)", borderBottom: "1px solid var(--color-border)" }}>
                {["#", "TIMESTAMP", "IP ADDRESS", "ISP", "NETWORK", "CPU / RAM", "BATTERY", "LOCATION", ""].map((h) => (
                  <th key={h} style={{
                    padding: "10px 12px",
                    textAlign: "left",
                    fontSize: "9px",
                    letterSpacing: "0.1em",
                    color: "var(--color-muted)",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((log, i) => (
                <LogRow key={log.id} log={log} index={i} />
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ padding: "12px 24px", fontSize: "10px", color: "var(--color-border)", fontFamily: "var(--font-mono)", borderTop: "1px solid var(--color-border)" }}>
        DIGITAL FOOTPRINT MONITOR • DATA IS STORED IN-MEMORY ONLY • CLEARED ON SERVER RESTART
      </div>
    </div>
  );
}
