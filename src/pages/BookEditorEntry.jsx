import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { api, fmtErr } from "@/lib/api";

async function createAndGoToEditor(navigate) {
  const { data } = await api.post("/projects", {
    name: "My Book",
    platform: "kdp",
    trim_size: "6x9",
    paper_type: "white_50lb",
    binding: "paperback",
    page_count: 200,
    project_type: "cover",
    series_name: "",
  });
  navigate(`/editor/${data.id}`, { replace: true });
}

const platinumText = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #E8E8E8 30%, #C0C0C0 65%, #888 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
};

export default function BookEditorEntry() {
  const { user, loading, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading) return;
    if (user) {
      createAndGoToEditor(navigate).catch(() => navigate("/dashboard", { replace: true }));
    }
  }, [user, loading, navigate]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(form.email, form.password, form.name);
      await createAndGoToEditor(navigate);
    } catch (err) {
      setError(fmtErr(err?.response?.data?.detail) || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (loading || user) {
    return (
      <div style={{ background: "#000", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ ...platinumText, fontFamily: "monospace", fontSize: "13px", letterSpacing: "0.15em", textTransform: "uppercase" }}>
          Opening your editor…
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "#000", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ width: "100%", maxWidth: "420px" }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <a href="/" style={{ display: "inline-block" }}>
            <img
              src="/brand/sparkprep-logo-platinum.webp"
              alt="Legenddary SparkPrep"
              style={{ height: "80px", width: "auto", objectFit: "contain" }}
              onError={e => { e.target.src = "/brand/sparkprep-logo-480.png"; }}
            />
          </a>
        </div>

        <div style={{ background: "#0A0A0C", border: "1px solid #1a1a1a", borderRadius: "16px", padding: "32px" }}>

          {/* Tool label — small platinum mono text, no yellow chip */}
          <p style={{ fontFamily: "monospace", fontSize: "11px", letterSpacing: "0.2em", textTransform: "uppercase", color: "#666", marginBottom: "16px" }}>
            Free Book Editor
          </p>

          {/* Platinum headline */}
          <h1 style={{ ...platinumText, fontSize: "32px", fontWeight: "900", fontStyle: "italic", lineHeight: 1.1, marginBottom: "12px" }}>
            Start Writing Your Book Here.
          </h1>
          <p style={{ color: "#888", fontSize: "14px", lineHeight: 1.6, marginBottom: "28px" }}>
            Create a free account and you're in the editor — automatic KDP & IngramSpark formatting included. No credit card.
          </p>

          <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <input
              type="text"
              placeholder="Your name"
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "13px 14px", color: "#e8e8e8", fontSize: "14px", outline: "none", width: "100%", boxSizing: "border-box" }}
            />
            <input
              type="email"
              placeholder="Email address"
              required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "13px 14px", color: "#e8e8e8", fontSize: "14px", outline: "none", width: "100%", boxSizing: "border-box" }}
            />
            <input
              type="password"
              placeholder="Create a password"
              required
              minLength={6}
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "13px 14px", color: "#e8e8e8", fontSize: "14px", outline: "none", width: "100%", boxSizing: "border-box" }}
            />

            {error && (
              <p style={{ color: "#f87171", fontSize: "13px", margin: "0" }}>{error}</p>
            )}

            {/* Yellow only on the main CTA button */}
            <button
              type="submit"
              disabled={busy}
              style={{
                background: busy ? "#b89e00" : "#FFE033",
                color: "#000",
                border: "none",
                borderRadius: "10px",
                padding: "15px",
                fontSize: "15px",
                fontWeight: "900",
                fontStyle: "italic",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                cursor: busy ? "not-allowed" : "pointer",
                marginTop: "6px",
                width: "100%",
              }}
            >
              {busy ? "Setting up your editor…" : "Start Writing Free →"}
            </button>
          </form>

          <p style={{ color: "#444", fontSize: "12px", textAlign: "center", marginTop: "18px" }}>
            Already have an account?{" "}
            <a href="/login" style={{ color: "#c0c0c0", textDecoration: "none" }}>Sign in</a>
          </p>
        </div>

        <p style={{ color: "#333", fontSize: "11px", textAlign: "center", marginTop: "16px", letterSpacing: "0.08em" }}>
          FREE FOREVER · NO CREDIT CARD · KDP & INGRAMSPARK READY
        </p>

        {/* Internal links — SEO cross-linking, no dead ends */}
        <div style={{ marginTop: "28px", borderTop: "1px solid #1a1a1a", paddingTop: "24px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <a href="/" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0A0A0C", border: "1px solid #1a1a1a", borderRadius: "10px", padding: "14px 16px", textDecoration: "none" }}>
            <span style={{ color: "#c0c0c0", fontSize: "13px", fontWeight: "600" }}>Check Your Book for Print Readiness</span>
            <span style={{ color: "#555", fontSize: "13px" }}>→</span>
          </a>
          <a href="/cover-designer" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0A0A0C", border: "1px solid #1a1a1a", borderRadius: "10px", padding: "14px 16px", textDecoration: "none" }}>
            <span style={{ color: "#c0c0c0", fontSize: "13px", fontWeight: "600" }}>Design Your Book Cover — Free</span>
            <span style={{ color: "#555", fontSize: "13px" }}>→</span>
          </a>
          <a href="/guides/" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0A0A0C", border: "1px solid #1a1a1a", borderRadius: "10px", padding: "14px 16px", textDecoration: "none" }}>
            <span style={{ color: "#c0c0c0", fontSize: "13px", fontWeight: "600" }}>Self-Publishing Guides</span>
            <span style={{ color: "#555", fontSize: "13px" }}>→</span>
          </a>
        </div>
      </div>
    </div>
  );
}
