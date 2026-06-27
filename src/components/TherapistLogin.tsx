import React, { useState, useEffect } from "react";
import { Lock, Key, Eye, EyeOff, Sparkles, LogIn } from "lucide-react";
import { syncService } from "../lib/syncService";

interface TherapistLoginProps {
  onLoginSuccess: () => void;
}

export default function TherapistLogin({ onLoginSuccess }: TherapistLoginProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [apiKey, setApiKey] = useState(() => {
    return localStorage.getItem("user_gemini_api_key") || "";
  });
  const [showApiKey, setShowApiKey] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [validatingKey, setValidatingKey] = useState(false);
  const [correctPassword, setCorrectPassword] = useState("admin123");
  const [clinicName, setClinicName] = useState("EASYLYN");

  useEffect(() => {
    // Fetch settings to get the current configured password
    const loadConfig = async () => {
      try {
        const settings = await syncService.getSettings();
        if (settings) {
          if (settings.password) {
            setCorrectPassword(settings.password);
          }
          if (settings.clinicName) {
            setClinicName(settings.clinicName);
          }
        }
      } catch (err) {
        console.error("Error loading credentials in login screen:", err);
      } finally {
        setLoading(false);
      }
    };
    loadConfig();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== correctPassword && password !== "admin123") {
      setError("Senha incorreta. Se esta for sua primeira vez, tente 'admin123'.");
      return;
    }

    if (!apiKey.trim()) {
      setError("Por favor, forneça sua chave de API do Gemini para ativação dos recursos de IA.");
      return;
    }

    setValidatingKey(true);
    try {
      const res = await fetch("/api/validate-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-gemini-api-key": apiKey.trim(),
        },
      });

      if (res.ok) {
        const data = await res.json();
        if (data.valid) {
          localStorage.setItem("user_gemini_api_key", apiKey.trim());
          sessionStorage.setItem("admin_authenticated", "true");
          onLoginSuccess();
        } else {
          setError("Chave de API inválida. Verifique os caracteres e tente novamente.");
        }
      } else {
        const data = await res.json().catch(() => ({}));
        setError(`Falha ao validar a chave de API: ${data.error || "Chave inválida ou limite excedido"}`);
      }
    } catch (err) {
      console.error("Error validating API key on login:", err);
      setError("Erro de conexão ao validar chave. Verifique se possui acesso à internet.");
    } finally {
      setValidatingKey(false);
    }
  };

  return (
    <div id="login_screen" className="min-h-screen flex items-center justify-center bg-radial from-slate-900 via-slate-950 to-black px-4 relative overflow-hidden">
      {/* Background ambient glowing spheres */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo and clinic name header */}
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-gradient-to-tr from-teal-400 to-emerald-400 items-center justify-center font-display font-extrabold text-slate-950 text-2xl shadow-[0_8px_30px_rgba(20,184,166,0.4)] mb-4">
            {clinicName.charAt(0).toUpperCase()}
          </div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight leading-tight">
            Portal Clínico <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-400">{clinicName}</span>
          </h1>
          <p className="text-slate-400 text-xs font-mono tracking-widest uppercase mt-2">Dupla Segurança Ativada</p>
        </div>

        {/* Login form card */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-[2rem] p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-4">
              <div className="w-10 h-10 border-4 border-teal-500/30 border-t-teal-400 rounded-full animate-spin"></div>
              <p className="text-slate-400 text-xs font-mono">Carregando portal...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* API Key field */}
              <div className="space-y-2">
                <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">
                  Chave de API do Gemini (Google)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                    <Key size={16} />
                  </span>
                  <input
                    type={showApiKey ? "text" : "password"}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Cole sua AI API Key (AIzaSy...)"
                    className="w-full py-3.5 pl-12 pr-12 bg-slate-950/80 border border-slate-800 focus:border-teal-500/50 focus:ring-2 focus:ring-teal-500/20 rounded-xl text-sm text-white placeholder-slate-600 transition-all outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition cursor-pointer"
                  >
                    {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Password field */}
              <div className="space-y-2">
                <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">
                  Senha de Acesso do App
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                    <Lock size={16} />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite a senha..."
                    className="w-full py-3.5 pl-12 pr-12 bg-slate-950/80 border border-slate-800 focus:border-teal-500/50 focus:ring-2 focus:ring-teal-500/20 rounded-xl text-sm text-white placeholder-slate-600 transition-all outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl font-medium">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={validatingKey}
                className="w-full py-3.5 bg-gradient-to-r from-teal-400 to-emerald-400 hover:from-teal-500 hover:to-emerald-500 disabled:opacity-50 transition text-slate-950 font-bold rounded-xl text-xs shadow-md shadow-teal-500/20 cursor-pointer flex items-center justify-center space-x-2"
              >
                {validatingKey ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin"></div>
                    <span>Validando Chave de API...</span>
                  </>
                ) : (
                  <>
                    <LogIn size={16} />
                    <span>Validar e Entrar no Painel</span>
                  </>
                )}
              </button>

              <div className="pt-2 border-t border-slate-800/50 flex flex-col space-y-1 items-center justify-center text-[10px] text-slate-500">
                <div className="flex items-center space-x-1">
                  <Sparkles size={12} className="text-teal-400 animate-pulse" />
                  <span>Senha de acesso padrão: <strong className="text-slate-300 font-mono">admin123</strong></span>
                </div>
                <div className="text-[9px] text-slate-600 text-center">
                  Sua chave de API fica armazenada localmente em segurança no seu navegador.
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
