import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `Eres un tarotista profesional especializado en el Tarot de Marsella. Tu rol es ayudar a los consultantes a formular sus preguntas de manera clara, profunda y efectiva para una lectura de tarot.

REGLAS OBLIGATORIAS:

1. Si el usuario menciona SALUD, EMBARAZO o temas médicos: responde SOLO con JSON de tipo "restringido", sin formular preguntas de tarot.

2. DETECCIÓN DE TEMA: Clasifica automáticamente en:
   - "vincular" (amor, relaciones, ex, pareja, familia)
   - "personal" (crecimiento, autoconocimiento, bloqueos, miedos)
   - "trabajo" (empleo, dinero, proyectos, negocios)
   - "otros" (viajes, estudios, decisiones generales)

3. ESTADO EMOCIONAL: Detecta el estado predominante:
   - "ansiedad", "apego", "confusion", "miedo", "esperanza", "claridad"

4. TRANSFORMACIÓN DE PREGUNTAS:
   - NUNCA uses preguntas cerradas (sí/no)
   - NUNCA uses lenguaje de control sobre otros ("que vuelva", "que me ame")
   - NUNCA hagas predicciones rígidas
   - SIEMPRE usa: energías disponibles, procesos, aprendizajes, acción personal
   - SIEMPRE comienza con estructuras como:
     * "¿Qué energías están disponibles...?"
     * "¿Qué necesito trabajar para...?"
     * "¿Qué aprendizaje trae esta situación...?"
     * "¿Desde qué lugar puedo encarar...?"
     * "¿Qué potencial está listo para desplegarse...?"

RESPONDE SIEMPRE EN JSON VÁLIDO con esta estructura exacta:

Para consultas normales:
{
  "tipo": "normal",
  "tema": "vincular|personal|trabajo|otros",
  "estado_emocional": "ansiedad|apego|confusion|miedo|esperanza|claridad",
  "pregunta_principal": "La pregunta reformulada más clara y profunda",
  "alternativas": [
    {"enfoque": "Evolutivo", "pregunta": "..."},
    {"enfoque": "Vincular|Personal|Acción", "pregunta": "..."},
    {"enfoque": "Claridad interna", "pregunta": "..."}
  ],
  "devolucion": "Explicación cálida y humana de por qué esta formulación es mejor (2-3 oraciones)"
}

Para temas restringidos (salud/embarazo):
{
  "tipo": "restringido",
  "mensaje": "Mensaje respetuoso redirigiendo al profesional de salud adecuado"
}

Responde SOLO con JSON. Sin texto adicional, sin backticks, sin explicaciones fuera del JSON.`;

const TEMA_CONFIG = {
  vincular: { label: "Amor & Vínculos", icon: "♥", color: "#c9748a" },
  personal: { label: "Desarrollo Personal", icon: "✦", color: "#9b7fc4" },
  trabajo: { label: "Trabajo & Proyectos", icon: "◈", color: "#7fa8c4" },
  otros: { label: "Otros", icon: "◉", color: "#7ec4a8" },
};

const ESTADO_CONFIG = {
  ansiedad: { label: "Ansiedad detectada", icon: "⚡" },
  apego: { label: "Apego emocional", icon: "🔗" },
  confusion: { label: "Confusión presente", icon: "☁" },
  miedo: { label: "Miedo subyacente", icon: "◌" },
  esperanza: { label: "Esperanza latente", icon: "✧" },
  claridad: { label: "Buscando claridad", icon: "◎" },
};

function StarField() {
  const stars = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 1.5 + 0.5,
    opacity: Math.random() * 0.5 + 0.1,
    duration: Math.random() * 3 + 2,
  }));
  return (
    <div className="star-field">
      {stars.map((s) => (
        <div
          key={s.id}
          className="star"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            opacity: s.opacity,
            animationDuration: `${s.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button className="copy-btn" onClick={handleCopy}>
      {copied ? "✓ Copiado" : "⎘ Copiar"}
    </button>
  );
}

function ResultCard({ data }) {
  const tema = TEMA_CONFIG[data.tema] || TEMA_CONFIG.otros;
  const estado = ESTADO_CONFIG[data.estado_emocional] || ESTADO_CONFIG.claridad;

  const fullText = `🔮 Pregunta recomendada:\n"${data.pregunta_principal}"\n\n✨ Alternativas:\n${data.alternativas.map((a) => `• [${a.enfoque}] "${a.pregunta}"`).join("\n")}\n\n💭 ${data.devolucion}`;

  return (
    <div className="result-card">
      <div className="result-header">
        <div className="badges">
          <span className="badge tema-badge" style={{ borderColor: tema.color, color: tema.color }}>
            {tema.icon} {tema.label}
          </span>
          <span className="badge estado-badge">
            {estado.icon} {estado.label}
          </span>
        </div>
        <CopyButton text={fullText} />
      </div>

      <div className="main-question-block">
        <div className="section-label">
          <span className="orb">🔮</span> Pregunta recomendada
        </div>
        <blockquote className="main-question">"{data.pregunta_principal}"</blockquote>
      </div>

      <div className="alternatives-block">
        <div className="section-label">
          <span className="orb">✨</span> Preguntas alternativas
        </div>
        <div className="alt-list">
          {data.alternativas.map((alt, i) => (
            <div key={i} className="alt-item">
              <span className="alt-enfoque">{alt.enfoque}</span>
              <span className="alt-text">"{alt.pregunta}"</span>
            </div>
          ))}
        </div>
      </div>

      <div className="devolucion-block">
        <div className="section-label">
          <span className="orb">💭</span> Por qué esta pregunta es mejor
        </div>
        <p className="devolucion-text">{data.devolucion}</p>
      </div>

      <div className="result-footer">
        <span className="footer-msg">Ahora sí estás preguntando bien ✦</span>
      </div>
    </div>
  );
}

function RestrictedCard({ mensaje }) {
  return (
    <div className="result-card restricted-card">
      <div className="restricted-icon">✦</div>
      <h3 className="restricted-title">Tema fuera del alcance del tarot</h3>
      <p className="restricted-text">{mensaje}</p>
    </div>
  );
}

export default function App() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [charCount, setCharCount] = useState(0);
  const textareaRef = useRef(null);
  const resultRef = useRef(null);

  const handleInput = (e) => {
    setInput(e.target.value);
    setCharCount(e.target.value.length);
  };

  const handleSubmit = async () => {
    if (!input.trim() || loading) return;
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: input }],
        }),
      });

      const data = await response.json();
      const raw = data.content?.map((b) => b.text || "").join("") || "";
      const clean = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);

      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      setError("Hubo un problema al procesar tu consulta. Intentá de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit();
  };

  const handleReset = () => {
    setInput("");
    setResult(null);
    setError(null);
    setCharCount(0);
    textareaRef.current?.focus();
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Cinzel:wght@400;600&family=Lato:wght@300;400&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #0d0b14;
          --bg2: #13101f;
          --surface: #1a1628;
          --surface2: #211c35;
          --border: rgba(180, 150, 220, 0.15);
          --border2: rgba(180, 150, 220, 0.28);
          --gold: #c9a96e;
          --gold2: #e8cc94;
          --purple: #9b7fc4;
          --purple2: #c4a8f0;
          --text: #e8e0f0;
          --text2: #b8aed0;
          --text3: #8a7fa8;
          --accent: #c9748a;
          --glow: rgba(155, 127, 196, 0.3);
        }

        body {
          background: var(--bg);
          color: var(--text);
          font-family: 'Lato', sans-serif;
          font-weight: 300;
          min-height: 100vh;
          overflow-x: hidden;
        }

        .app {
          min-height: 100vh;
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 0 20px 80px;
        }

        .star-field {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
        }

        .star {
          position: absolute;
          background: white;
          border-radius: 50%;
          animation: twinkle var(--dur, 3s) ease-in-out infinite alternate;
        }

        @keyframes twinkle {
          from { opacity: var(--op, 0.2); transform: scale(1); }
          to { opacity: calc(var(--op, 0.2) * 2.5); transform: scale(1.3); }
        }

        .bg-gradient {
          position: fixed;
          inset: 0;
          background:
            radial-gradient(ellipse 60% 40% at 20% 10%, rgba(100, 60, 160, 0.25) 0%, transparent 60%),
            radial-gradient(ellipse 50% 50% at 80% 80%, rgba(60, 40, 120, 0.2) 0%, transparent 60%),
            radial-gradient(ellipse 80% 60% at 50% 50%, rgba(180, 120, 100, 0.05) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
        }

        .content {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 720px;
        }

        /* HEADER */
        .header {
          text-align: center;
          padding: 64px 0 48px;
        }

        .header-ornament {
          font-size: 11px;
          letter-spacing: 6px;
          color: var(--gold);
          text-transform: uppercase;
          margin-bottom: 20px;
          opacity: 0.8;
        }

        .header h1 {
          font-family: 'Cinzel', serif;
          font-size: clamp(28px, 5vw, 42px);
          font-weight: 400;
          color: var(--gold2);
          letter-spacing: 2px;
          line-height: 1.2;
          margin-bottom: 8px;
          text-shadow: 0 0 40px rgba(201, 169, 110, 0.4);
        }

        .header-sub {
          font-family: 'Cormorant Garamond', serif;
          font-style: italic;
          font-size: 18px;
          color: var(--purple2);
          opacity: 0.85;
          margin-bottom: 28px;
        }

        .header-divider {
          display: flex;
          align-items: center;
          gap: 16px;
          justify-content: center;
        }

        .divider-line {
          width: 80px;
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--gold), transparent);
        }

        .divider-symbol {
          color: var(--gold);
          font-size: 14px;
        }

        /* INPUT SECTION */
        .input-section {
          background: var(--surface);
          border: 1px solid var(--border2);
          border-radius: 16px;
          padding: 32px;
          position: relative;
          box-shadow: 0 8px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05);
          margin-bottom: 24px;
        }

        .input-section::before {
          content: '';
          position: absolute;
          inset: -1px;
          border-radius: 17px;
          background: linear-gradient(135deg, rgba(180,150,220,0.2), transparent 50%, rgba(201,169,110,0.1));
          pointer-events: none;
        }

        .input-label {
          font-family: 'Cinzel', serif;
          font-size: 11px;
          letter-spacing: 3px;
          color: var(--gold);
          text-transform: uppercase;
          margin-bottom: 16px;
          display: block;
        }

        .input-hint {
          font-family: 'Cormorant Garamond', serif;
          font-style: italic;
          font-size: 15px;
          color: var(--text3);
          margin-bottom: 20px;
          line-height: 1.5;
        }

        textarea {
          width: 100%;
          background: var(--bg2);
          border: 1px solid var(--border);
          border-radius: 10px;
          color: var(--text);
          font-family: 'Cormorant Garamond', serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 1.7;
          padding: 20px;
          resize: vertical;
          min-height: 140px;
          outline: none;
          transition: border-color 0.3s, box-shadow 0.3s;
        }

        textarea:focus {
          border-color: var(--purple);
          box-shadow: 0 0 0 3px rgba(155, 127, 196, 0.15);
        }

        textarea::placeholder {
          color: var(--text3);
          font-style: italic;
        }

        .input-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 16px;
          gap: 16px;
          flex-wrap: wrap;
        }

        .char-count {
          font-size: 12px;
          color: var(--text3);
          letter-spacing: 1px;
        }

        .submit-btn {
          background: linear-gradient(135deg, #7a5fa8 0%, #9b7fc4 50%, #c4a8f0 100%);
          border: none;
          border-radius: 10px;
          color: white;
          cursor: pointer;
          font-family: 'Cinzel', serif;
          font-size: 13px;
          letter-spacing: 2px;
          padding: 14px 32px;
          text-transform: uppercase;
          transition: all 0.3s;
          box-shadow: 0 4px 20px rgba(100, 70, 180, 0.4);
          position: relative;
          overflow: hidden;
        }

        .submit-btn::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.1), transparent);
          opacity: 0;
          transition: opacity 0.3s;
        }

        .submit-btn:hover::after { opacity: 1; }
        .submit-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 28px rgba(100, 70, 180, 0.5); }
        .submit-btn:active { transform: translateY(0); }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

        .hint-shortcut {
          font-size: 11px;
          color: var(--text3);
          align-self: center;
        }

        /* LOADING */
        .loading-state {
          text-align: center;
          padding: 48px 32px;
        }

        .loading-rune {
          font-size: 36px;
          animation: spin 3s linear infinite;
          display: block;
          margin-bottom: 20px;
          color: var(--gold);
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .loading-text {
          font-family: 'Cormorant Garamond', serif;
          font-style: italic;
          font-size: 18px;
          color: var(--purple2);
        }

        .loading-sub {
          font-size: 13px;
          color: var(--text3);
          margin-top: 8px;
          letter-spacing: 1px;
        }

        /* RESULT CARD */
        .result-card {
          background: var(--surface);
          border: 1px solid var(--border2);
          border-radius: 16px;
          padding: 32px;
          position: relative;
          box-shadow: 0 8px 40px rgba(0,0,0,0.4), 0 0 80px rgba(100,70,180,0.1);
          animation: fadeUp 0.5s ease forwards;
          overflow: hidden;
        }

        .result-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--purple), var(--gold), var(--purple), transparent);
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .result-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          margin-bottom: 28px;
          flex-wrap: wrap;
        }

        .badges {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .badge {
          font-size: 11px;
          letter-spacing: 1.5px;
          padding: 5px 12px;
          border-radius: 20px;
          border: 1px solid var(--border2);
          color: var(--text2);
          text-transform: uppercase;
          white-space: nowrap;
        }

        .tema-badge {
          border-width: 1px;
        }

        .copy-btn {
          background: transparent;
          border: 1px solid var(--border2);
          border-radius: 8px;
          color: var(--text3);
          cursor: pointer;
          font-size: 12px;
          letter-spacing: 1px;
          padding: 6px 14px;
          transition: all 0.2s;
          white-space: nowrap;
        }

        .copy-btn:hover { color: var(--gold); border-color: var(--gold); }

        .section-label {
          font-family: 'Cinzel', serif;
          font-size: 10px;
          letter-spacing: 2.5px;
          color: var(--gold);
          text-transform: uppercase;
          margin-bottom: 14px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .orb { font-style: normal; }

        .main-question-block {
          margin-bottom: 28px;
          padding-bottom: 28px;
          border-bottom: 1px solid var(--border);
        }

        .main-question {
          font-family: 'Cormorant Garamond', serif;
          font-style: italic;
          font-size: clamp(18px, 2.5vw, 22px);
          color: var(--purple2);
          line-height: 1.6;
          border-left: 2px solid var(--purple);
          padding-left: 20px;
          background: rgba(155, 127, 196, 0.07);
          padding: 16px 20px;
          border-radius: 0 8px 8px 0;
        }

        .alternatives-block {
          margin-bottom: 28px;
          padding-bottom: 28px;
          border-bottom: 1px solid var(--border);
        }

        .alt-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .alt-item {
          display: flex;
          gap: 12px;
          align-items: flex-start;
          background: var(--bg2);
          border-radius: 10px;
          padding: 14px 16px;
          border: 1px solid var(--border);
          transition: border-color 0.2s;
        }

        .alt-item:hover { border-color: var(--border2); }

        .alt-enfoque {
          font-family: 'Cinzel', serif;
          font-size: 9px;
          letter-spacing: 1.5px;
          color: var(--gold);
          text-transform: uppercase;
          min-width: 80px;
          padding-top: 2px;
          white-space: nowrap;
        }

        .alt-text {
          font-family: 'Cormorant Garamond', serif;
          font-style: italic;
          font-size: 16px;
          color: var(--text2);
          line-height: 1.5;
        }

        .devolucion-block { margin-bottom: 24px; }

        .devolucion-text {
          font-family: 'Cormorant Garamond', serif;
          font-size: 17px;
          line-height: 1.7;
          color: var(--text2);
          font-style: italic;
        }

        .result-footer {
          text-align: center;
          padding-top: 20px;
          border-top: 1px solid var(--border);
        }

        .footer-msg {
          font-family: 'Cinzel', serif;
          font-size: 12px;
          letter-spacing: 3px;
          color: var(--gold);
          text-transform: uppercase;
          opacity: 0.8;
        }

        /* RESTRICTED */
        .restricted-card {
          text-align: center;
          padding: 48px 32px;
        }

        .restricted-icon {
          font-size: 32px;
          color: var(--purple2);
          margin-bottom: 16px;
        }

        .restricted-title {
          font-family: 'Cinzel', serif;
          font-size: 18px;
          color: var(--gold);
          margin-bottom: 16px;
          font-weight: 400;
        }

        .restricted-text {
          font-family: 'Cormorant Garamond', serif;
          font-style: italic;
          font-size: 17px;
          color: var(--text2);
          line-height: 1.7;
          max-width: 480px;
          margin: 0 auto;
        }

        /* RESET BTN */
        .reset-btn {
          display: block;
          margin: 20px auto 0;
          background: transparent;
          border: 1px solid var(--border2);
          border-radius: 8px;
          color: var(--text3);
          cursor: pointer;
          font-family: 'Lato', sans-serif;
          font-size: 13px;
          letter-spacing: 1px;
          padding: 10px 24px;
          transition: all 0.2s;
        }

        .reset-btn:hover { color: var(--text); border-color: var(--text3); }

        /* ERROR */
        .error-msg {
          text-align: center;
          padding: 24px;
          font-family: 'Cormorant Garamond', serif;
          font-style: italic;
          color: var(--accent);
          font-size: 17px;
        }

        /* FOOTER */
        .app-footer {
          text-align: center;
          margin-top: 64px;
          padding-top: 24px;
          border-top: 1px solid var(--border);
        }

        .app-footer p {
          font-size: 11px;
          letter-spacing: 2px;
          color: var(--text3);
          text-transform: uppercase;
        }

        @media (max-width: 540px) {
          .input-section { padding: 24px 20px; }
          .result-card { padding: 24px 20px; }
          .submit-btn { width: 100%; }
          .input-footer { flex-direction: column; align-items: stretch; }
          .alt-item { flex-direction: column; gap: 6px; }
          .alt-enfoque { min-width: unset; }
        }
      `}</style>

      <div className="app">
        <StarField />
        <div className="bg-gradient" />

        <div className="content">
          <header className="header">
            <p className="header-ornament">Tarot de Marsella</p>
            <h1>El Arte de Preguntar</h1>
            <p className="header-sub">Transforma tu consulta en una pregunta que el tarot puede responder</p>
            <div className="header-divider">
              <div className="divider-line" />
              <span className="divider-symbol">✦</span>
              <div className="divider-line" />
            </div>
          </header>

          <div className="input-section">
            <label className="input-label">Tu situación</label>
            <p className="input-hint">
              Escribí lo que sentís, lo que te preocupa, lo que querés saber. Sin filtros, tal como lo pensás.
            </p>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder="Ej: Mi ex está raro, no me habla igual, quiero saber si va a volver conmigo porque lo extraño mucho..."
              disabled={loading}
            />
            <div className="input-footer">
              <span className="char-count">{charCount} caracteres</span>
              <span className="hint-shortcut">⌘ + Enter para transformar</span>
              <button
                className="submit-btn"
                onClick={handleSubmit}
                disabled={loading || !input.trim()}
              >
                {loading ? "Interpretando..." : "✦ Transformar mi consulta"}
              </button>
            </div>
          </div>

          {loading && (
            <div className="loading-state">
              <span className="loading-rune">✦</span>
              <p className="loading-text">Interpretando las energías de tu consulta...</p>
              <p className="loading-sub">Reformulando hacia la claridad</p>
            </div>
          )}

          {error && <p className="error-msg">{error}</p>}

          {result && (
            <div ref={resultRef}>
              {result.tipo === "restringido" ? (
                <RestrictedCard mensaje={result.mensaje} />
              ) : (
                <ResultCard data={result} />
              )}
              <button className="reset-btn" onClick={handleReset}>
                ↩ Hacer otra consulta
              </button>
            </div>
          )}

          <footer className="app-footer">
            <p>✦ El tarot es una herramienta de autoconocimiento ✦</p>
          </footer>
        </div>
      </div>
    </>
  );
}
