import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { api, fmtErr } from "@/lib/api";
import { SparkPrepLogo } from "@/components/Logo";
import { Zap } from "lucide-react";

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

export default function BookEditorEntry() {
  const { user, loading, register, fmtErr: authFmtErr } = useAuth();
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
        <div style={{ color: "#FFE033", fontFamily: "monospace", fontSize: "13px", letterSpacing: "0.15em", textTransform: "uppercase" }}>
          Opening your editor…
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "#000", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ width: "100%", maxWidth: "420px" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <a href="/" style={{ display: "inline-block" }}>
            <img src="/brand/sparkprep-logo-480.png" alt="SparkPrep" style={{ height: "60px", width: "auto" }} />
          </a>
        </div>

        <div style={{ background: "#0A0A0C", border: "1px solid #1a1a1a", borderRadius: "16px", padding: "32px" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#FFE033", color: "#000", fontSize: "11px", fontWeight: "700", letterSpacing: "0.18em", textTransform: "uppercase", padding: "4px 12px", borderRadius: "4px", marginBottom: "20px" }}>
            <Zap size={12} /> Free Book Editor
          </div>

          <h1 style={{ color: "#fff", fontSize: "26px", fontWeight: "900", fontStyle: "italic", lineHeight: 1.1, marginBottom: "8px" }}>
            Start writing your book. Free.
          </h1>
          <p style={{ color: "#999", fontSize: "14px", lineHeight: 1.5, marginBottom: "28px" }}>
            Create a free account and you're in the editor — automatic KDP & IngramSpark formatting included.
          </p>

          <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <input
              type="text"
              placeholder="Your name"
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              style={{ background: "#111", border: "1px solid #333", borderRadius: "8px", padding: "12px 14px", color: "#fff", fontSize: "14px", outline: "none" }}
            />
            <input
              type="email"
              placeholder="Email address"
              required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              style={{ background: "#111", border: "1px solid #333", borderRadius: "8px", padding: "12px 14px", color: "#fff", fontSize: "14px", outline: "none" }}
            />
            <input
              type="password"
              placeholder="Create a password"
              required
              minLength={6}
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              style={{ background: "#111", border: "1px solid #333", borderRadius: "8px", padding: "12px 14px", color: "#fff", fontSize: "14px", outline: "none" }}
            />

            {error && (
              <p style={{ color: "#f87171", fontSize: "13px", margin: "0" }}>{error}</p>
            )}

            <button
              type="submit"
              disabled={busy}
              style={{ background: "#FFE033", color: "#000", border: "none", borderRadius: "10px", padding: "14px", fontSize: "15px", fontWeight: "900", fontStyle: "italic", textTransform: "uppercase", letterSpacing: "0.1em", cursor: busy ? "not-allowed" : "pointer", opacity: busy ? 0.7 : 1, marginTop: "4px" }}
            >
              {busy ? "Opening editor…" : "Open My Free Book Editor →"}
            </button>
          </form>

          <p style={{ color: "#555", fontSize: "12px", textAlign: "center", marginTop: "16px" }}>
            Already have an account?{" "}
            <a href="/login" style={{ color: "#FFE033", textDecoration: "none" }}>Sign in</a>
          </p>
        </div>

        <p style={{ color: "#444", fontSize: "11px", textAlign: "center", marginTop: "16px" }}>
          Free forever · No credit card · KDP & IngramSpark ready
        </p>
      </div>
    </div>
  );
}
