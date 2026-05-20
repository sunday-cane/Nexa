"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { setSkipSplash } from "@/lib/prefs";
import { useNexaStore } from "@/hooks/useNexaStore";

const ACCENT_COLORS = ["#b8ff3c", "#22d3ee", "#ff4d6d", "#6d28d9"];

export function SettingsSection() {
  const {
    lightMode,
    setLightMode,
    accentColor,
    setAccentColor,
    data,
    toggleStealth,
    panicLock,
    logout,
    setAlwaysRotateGhost,
    updateGhostId,
    updatePassword,
    isCloud,
  } = useNexaStore();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"account" | "appearance" | "privacy">("account");
  
  const [ghostIdInput, setGhostIdInput] = useState(data.session?.ghostId || "");
  const [passwordInput, setPasswordInput] = useState("");
  const [updating, setUpdating] = useState(false);

  const handleUpdateGhostId = async () => {
    setUpdating(true);
    await updateGhostId(ghostIdInput);
    setUpdating(false);
  };

  const handleUpdatePassword = async () => {
    setUpdating(true);
    const success = await updatePassword(passwordInput);
    if (success) setPasswordInput("");
    setUpdating(false);
  };

  return (
    <section className="panel glass" style={{ padding: "0" }}>
      <div style={{ padding: "1.5rem", borderBottom: "1px solid var(--border)" }}>
        <h2 style={{ margin: 0, fontSize: "1.5rem" }}>Settings</h2>
      </div>

      <div className="tabs" style={{ display: "flex", borderBottom: "1px solid var(--border)", padding: "0 1rem" }}>
        {["account", "appearance", "privacy"].map((tab) => (
          <button
            key={tab}
            className={`tab ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab as any)}
            style={{
              background: "none",
              border: "none",
              padding: "1rem",
              color: activeTab === tab ? "var(--text)" : "var(--muted)",
              borderBottom: activeTab === tab ? "2px solid var(--accent)" : "2px solid transparent",
              cursor: "pointer",
              textTransform: "capitalize",
              fontWeight: activeTab === tab ? "bold" : "normal",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div style={{ padding: "1.5rem" }}>
        {activeTab === "account" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div className="input-group">
              <label style={{ display: "block", marginBottom: "0.5rem", color: "var(--muted)" }}>Ghost ID</label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                  type="text"
                  className="input"
                  value={ghostIdInput}
                  onChange={(e) => setGhostIdInput(e.target.value)}
                  placeholder="Enter new Ghost ID"
                  style={{ flex: 1 }}
                />
                <button 
                  className="btn" 
                  onClick={handleUpdateGhostId} 
                  disabled={updating || ghostIdInput === data.session?.ghostId}
                >
                  Update
                </button>
              </div>
            </div>

            {isCloud && (
              <div className="input-group">
                <label style={{ display: "block", marginBottom: "0.5rem", color: "var(--muted)" }}>Password</label>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <input
                    type="password"
                    className="input"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter new password"
                    style={{ flex: 1 }}
                  />
                  <button 
                    className="btn" 
                    onClick={handleUpdatePassword} 
                    disabled={updating || !passwordInput}
                  >
                    Change
                  </button>
                </div>
              </div>
            )}

            <div style={{ marginTop: "1rem", paddingTop: "1.5rem", borderTop: "1px solid var(--border)" }}>
              <button
                type="button"
                className="btn danger"
                style={{ width: "100%" }}
                onClick={async () => {
                  await logout();
                  router.push("/");
                }}
              >
                Terminate Session
              </button>
            </div>
          </div>
        )}

        {activeTab === "appearance" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div className="row split">
              <span>Surface Mode</span>
              <div className="row">
                <button
                  type="button"
                  className={`btn btn-outline ${!lightMode ? "active" : ""}`}
                  onClick={() => setLightMode(false)}
                >
                  Dark
                </button>
                <button
                  type="button"
                  className={`btn btn-outline ${lightMode ? "active" : ""}`}
                  onClick={() => setLightMode(true)}
                >
                  Light
                </button>
              </div>
            </div>
            <div className="row split">
              <span>Accent Color</span>
              <div className="row">
                {ACCENT_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`color-dot ${accentColor === color ? "active" : ""}`}
                    style={{ background: color }}
                    onClick={() => setAccentColor(color)}
                    aria-label={`Accent ${color}`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "privacy" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div className="row split">
              <div>
                <span style={{ display: "block" }}>Always Rotate Ghost ID</span>
                <small style={{ color: "var(--muted)" }}>Generate a new ID for every post</small>
              </div>
              <button
                type="button"
                className={`btn btn-outline ${data.alwaysRotateGhost ? "active" : ""}`}
                onClick={() => setAlwaysRotateGhost(!data.alwaysRotateGhost)}
              >
                {data.alwaysRotateGhost ? "On" : "Off"}
              </button>
            </div>
            
            <div className="row split">
              <div>
                <span style={{ display: "block" }}>Stealth Mode</span>
                <small style={{ color: "var(--muted)" }}>Hide profile from explore algorithms</small>
              </div>
              <button 
                type="button" 
                className={`btn btn-outline ${data.stealthMode ? "active" : ""}`} 
                onClick={toggleStealth}
              >
                {data.stealthMode ? "Enabled" : "Enable"}
              </button>
            </div>

            <div className="row split">
              <div>
                <span style={{ display: "block" }}>Fast entry (skip splash)</span>
                <small style={{ color: "var(--muted)" }}>Skip loading animation on startup</small>
              </div>
              <button type="button" className="btn btn-outline" onClick={() => setSkipSplash(true)}>
                Enable
              </button>
            </div>

            <div style={{ marginTop: "1rem", paddingTop: "1.5rem", borderTop: "1px solid var(--border)" }}>
              <div className="row split">
                <div>
                  <span style={{ display: "block", color: "var(--danger)" }}>Panic Lock</span>
                  <small style={{ color: "var(--muted)" }}>Instantly clear sensitive cache</small>
                </div>
                <button type="button" className="btn danger" onClick={panicLock}>
                  Activate
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
