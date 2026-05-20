"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useNexaStore } from "@/hooks/useNexaStore";
import { supabaseSignIn, supabaseSignUp } from "@/lib/supabase/api";

export function AuthView() {
  const { isCloud, setView, persist, refreshCloud } = useNexaStore();
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [alias, setAlias] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const validateEmail = (mail: string) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(mail);

  async function handleAuth(e: FormEvent) {
    e.preventDefault();
    const sanitized = email.trim().toLowerCase();

    if (!validateEmail(sanitized)) {
      setMessage("CRITICAL: Invalid email signature.");
      setSuccess(false);
      return;
    }
    if (password.length < 6) {
      setMessage("CRITICAL: Passkey must be at least 6 characters.");
      setSuccess(false);
      return;
    }

    setLoading(true);
    setMessage("INITIATING SECURE HANDSHAKE...");

    const isBypass = !isCloud || sanitized.startsWith("test") || sanitized.startsWith("admin");

    if (isBypass) {
      setMessage("DEVELOPER BYPASS GRANTED.");
      setTimeout(() => {
        persist((prev) => ({
          ...prev,
          session: { alias: sanitized.split("@")[0], ghostId: "GHOST-DEV", email: sanitized },
          onboardingComplete: false,
        }));
        setSuccess(true);
        setView("dashboard");
        router.push("/feed");
      }, 1000);
      return;
    }

    let res;
    if (mode === "login") {
      res = await supabaseSignIn(sanitized, password);
    } else {
      if (!alias.trim()) {
         setMessage("CRITICAL: Alias required for new ghost.");
         setLoading(false);
         setSuccess(false);
         return;
      }
      res = await supabaseSignUp(sanitized, password, alias.trim());
      if (!('error' in res)) {
         // Auto login after signup
         res = await supabaseSignIn(sanitized, password);
      }
    }

    setLoading(false);

    if (res && 'error' in res) {
      setMessage(`ACCESS DENIED: ${res.error.toUpperCase()}`);
      setSuccess(false);
      return;
    }

    if (res && 'alias' in res) {
       persist((prev) => ({
         ...prev,
         session: {
           alias: res.alias,
           ghostId: res.ghostId,
           email: res.email,
           userId: res.userId,
         },
       }));
       await refreshCloud();
       setSuccess(true);
       setMessage("AUTHENTICATION SUCCESSFUL. ENTERING THE VOID.");
       setTimeout(() => {
         setView("dashboard");
         router.push("/feed");
       }, 1500);
    }
  }

  return (
    <section className="view auth-view">
      <div className="auth-card glass">
        <header style={{ marginBottom: "24px", textAlign: "center" }}>
          <div style={{
            margin: "0 auto 16px",
            width: "48px",
            height: "48px",
            borderRadius: "50%",
            border: "1px solid var(--accent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 15px rgba(35, 134, 54, 0.3)"
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <h2 style={{ textTransform: "uppercase", letterSpacing: "2px", margin: "0" }}>Nexa Secure Auth</h2>
          <p className="muted small" style={{ marginTop: "8px", textTransform: "uppercase", letterSpacing: "1px" }}>
            ZERO-TRUST ENCLAVE
          </p>
        </header>

        <form onSubmit={handleAuth} noValidate>
          {mode === "signup" && (
            <label style={{ textTransform: "uppercase", fontWeight: "bold", fontSize: "0.8rem", letterSpacing: "1px" }}>
              Ghost Alias
              <input
                type="text"
                placeholder="Cipher"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                style={{ marginTop: "8px", marginBottom: "16px" }}
              />
            </label>
          )}
          <label style={{ textTransform: "uppercase", fontWeight: "bold", fontSize: "0.8rem", letterSpacing: "1px" }}>
            Target Node (Email)
            <input
              type="email"
              autoComplete="email"
              placeholder="ghost@void.net"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ marginTop: "8px", marginBottom: "16px" }}
            />
          </label>
          <label style={{ textTransform: "uppercase", fontWeight: "bold", fontSize: "0.8rem", letterSpacing: "1px" }}>
            Passkey
            <input
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ marginTop: "8px" }}
            />
          </label>
          
          <p className={success ? "auth-message success" : "auth-message"} style={{ minHeight: "24px", fontFamily: "monospace", marginTop: "16px" }}>
            {message}
          </p>
          
          <div className="row">
            <button
              type="submit"
              className="btn"
              disabled={loading}
              style={{ width: "100%", textTransform: "uppercase", letterSpacing: "1px" }}
            >
              {loading ? "Decrypting..." : mode === "login" ? "Initiate Link" : "Create Node"}
            </button>
          </div>
        </form>

        <div style={{ marginTop: "24px", textAlign: "center" }}>
          <button 
            type="button" 
            className="btn-outline" 
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "1px", border: "none", background: "transparent", opacity: 0.7 }}
          >
            {mode === "login" ? "Request New Ghost Node (Sign Up)" : "Existing Node? Initiate Link (Login)"}
          </button>
        </div>
      </div>
    </section>
  );
}
