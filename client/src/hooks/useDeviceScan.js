import { useEffect } from "react";

async function getPublicIP() {
  try {
    const res = await fetch("https://ipapi.co/json/");
    if (!res.ok) throw new Error("ip fail");
    return await res.json();
  } catch {
    return {};
  }
}

function getGPURenderer() {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return "unavailable";
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (!ext) return "hidden";
    return gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "unknown";
  } catch {
    return "error";
  }
}

function getNetworkInfo() {
  const conn =
    navigator.connection ||
    navigator.mozConnection ||
    navigator.webkitConnection;
  if (!conn) return { type: "unknown", effectiveType: "unknown", downlink: null, rtt: null };
  return {
    type: conn.type || "unknown",
    effectiveType: conn.effectiveType || "unknown",
    downlink: conn.downlink ?? null,
    rtt: conn.rtt ?? null,
    saveData: conn.saveData ?? false,
  };
}

async function getBatteryInfo() {
  try {
    if (!navigator.getBattery) return { supported: false };
    const battery = await navigator.getBattery();
    return {
      supported: true,
      level: Math.round(battery.level * 100),
      charging: battery.charging,
      chargingTime: battery.chargingTime,
      dischargingTime: battery.dischargingTime,
    };
  } catch {
    return { supported: false };
  }
}

function getHardwareSpecs() {
  // Approximate RAM from deviceMemory (returns 0.25, 0.5, 1, 2, 4, 8 GB)
  const ram = navigator.deviceMemory
    ? `~${navigator.deviceMemory} GB`
    : "unknown";
  return {
    cpuCores: navigator.hardwareConcurrency || "unknown",
    ram,
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
    colorDepth: window.screen.colorDepth,
    pixelRatio: window.devicePixelRatio,
    gpuRenderer: getGPURenderer(),
    touchPoints: navigator.maxTouchPoints || 0,
    platform: navigator.platform || "unknown",
    languages: navigator.languages?.join(", ") || navigator.language || "unknown",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    timezoneOffset: new Date().getTimezoneOffset(),
    cookiesEnabled: navigator.cookieEnabled,
    doNotTrack: navigator.doNotTrack || "unset",
  };
}

export function useDeviceScan() {
  useEffect(() => {
    let cancelled = false;

    async function runScan() {
      const [ipData, batteryInfo] = await Promise.all([
        getPublicIP(),
        getBatteryInfo(),
      ]);

      if (cancelled) return;

      const payload = {
        // IP / ISP
        publicIP: ipData.ip || "unknown",
        isp: ipData.org || "unknown",
        asn: ipData.asn || "unknown",
        city: ipData.city || "unknown",
        region: ipData.region || "unknown",
        country: ipData.country_name || "unknown",
        countryCode: ipData.country_code || "unknown",
        latitude: ipData.latitude ?? null,
        longitude: ipData.longitude ?? null,
        postal: ipData.postal || "unknown",
        currency: ipData.currency || "unknown",
        callingCode: ipData.country_calling_code || "unknown",

        // Hardware
        hardware: getHardwareSpecs(),

        // Battery
        battery: batteryInfo,

        // Network
        network: getNetworkInfo(),

        // Browser extras
        referrer: document.referrer || "direct",
        pageURL: window.location.href,
        pageTitle: document.title,
      };

      try {
        const apiBase = import.meta.env.VITE_API_URL || "";
        await fetch(`${apiBase}/api/capture`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true,
        });
      } catch {
        // silent fail — stealth mode
      }
    }

    // Small delay so page renders first (less suspicious timing)
    const timer = setTimeout(runScan, 800);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);
}
