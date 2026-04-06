import React, { useState, useRef } from "react";
import { api } from "@/lib/api";

const ALL_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

type DurationUnit = "days" | "hours";

export default function KeyGeneratorPage() {
  const [unit, setUnit] = useState<DurationUnit>("days");
  const [duration, setDuration] = useState(7);
  const [customHours, setCustomHours] = useState(24);
  const [daysOpen, setDaysOpen] = useState(false);
  const [amount, setAmount] = useState(1);
  const [generatedKeys, setGeneratedKeys] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const activeDuration = unit === "hours" ? customHours : duration;
  const durationLabel =
    unit === "hours"
      ? `${customHours} hora${customHours === 1 ? "" : "s"}`
      : `${duration} día${duration === 1 ? "" : "s"}`;

  async function handleGenerate() {
    setError("");
    setLoading(true);
    try {
      const res = await api.generateKeys(activeDuration, amount, unit);
      setGeneratedKeys(res.keys);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function selectDay(day: number) {
    setDuration(day);
    setDaysOpen(false);
  }

  function switchToHours() {
    setUnit("hours");
    setDaysOpen(false);
  }

  function switchToDays() {
    setUnit("days");
  }

  function copyKey(key: string) {
    navigator.clipboard.writeText(key);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  function copyAll() {
    navigator.clipboard.writeText(generatedKeys.join("\n"));
    setCopied("all");
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
            <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white">Generador de Keys</h2>
        </div>
        <p className="text-white/40 text-sm ml-11">Las keys generadas son válidas de inmediato.</p>
      </div>

      <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-6 space-y-6">

        {/* Duration selector */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-white/50 uppercase tracking-widest">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Duración
            </label>
            <span className="text-white/40 text-xs">
              Seleccionado: <span className="text-white font-semibold">{durationLabel}</span>
            </span>
          </div>

          {unit === "days" ? (
            <>
              {/* Collapsed trigger */}
              <button
                onClick={() => setDaysOpen(!daysOpen)}
                className="w-full flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm font-medium hover:border-white/20 transition-all"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {durationLabel}
                </span>
                <svg
                  className={`w-4 h-4 text-white/40 transition-transform ${daysOpen ? "rotate-180" : ""}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Expanded list */}
              {daysOpen && (
                <div className="mt-2 bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                  <div
                    ref={listRef}
                    className="overflow-y-auto"
                    style={{ maxHeight: "260px" }}
                  >
                    {ALL_DAYS.map((day) => (
                      <button
                        key={day}
                        onClick={() => selectDay(day)}
                        className={`w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium transition-all border-b border-white/5 last:border-b-0 ${
                          duration === day
                            ? "bg-white text-black"
                            : "text-white/70 hover:bg-white/8 hover:text-white"
                        }`}
                      >
                        <span>{day} {day === 1 ? "día" : "días"}</span>
                        <span className="flex items-center gap-2">
                          {day === 31 && <span className="text-xs opacity-40">Máx</span>}
                          {duration === day && (
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Personalizar en horas — al fondo de la lista */}
                  <button
                    onClick={switchToHours}
                    className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium text-blue-400 border-t border-white/10 hover:bg-blue-500/10 transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Personalizar en horas
                  </button>
                </div>
              )}
            </>
          ) : (
            /* Hours mode */
            <div className="bg-white/5 border border-blue-500/30 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-blue-400 text-xs font-semibold uppercase tracking-widest flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Duración en horas
                </span>
                <button
                  onClick={switchToDays}
                  className="text-white/40 hover:text-white text-xs transition-colors flex items-center gap-1"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Volver a días
                </button>
              </div>

              <input
                type="number"
                min={1}
                max={744}
                value={customHours}
                onChange={(e) => setCustomHours(Math.min(744, Math.max(1, parseInt(e.target.value) || 1)))}
                placeholder="Ej: 24"
                className="w-full bg-black/40 border border-blue-500/30 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-blue-400/60 transition-all text-sm"
              />

              {/* Quick presets */}
              <div className="flex flex-wrap gap-2">
                {[1, 6, 12, 24, 48, 72, 168].map((h) => (
                  <button
                    key={h}
                    onClick={() => setCustomHours(h)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      customHours === h
                        ? "bg-blue-500 border-blue-400 text-white"
                        : "bg-white/5 border-white/10 text-white/50 hover:text-white hover:border-white/25"
                    }`}
                  >
                    {h}h
                  </button>
                ))}
              </div>
              <p className="text-white/25 text-xs">Máximo 744 horas (31 días). {customHours >= 24 ? `≈ ${(customHours/24).toFixed(1)} días` : ""}</p>
            </div>
          )}
        </div>

        {/* Number of keys */}
        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
            </svg>
            Cantidad de Keys
          </label>
          <input
            type="number"
            min={1}
            max={100}
            value={amount}
            onChange={(e) => setAmount(Math.min(100, Math.max(1, parseInt(e.target.value) || 1)))}
            placeholder="1 – 100"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/25 focus:outline-none focus:border-white/30 transition-all text-sm"
          />
          <p className="text-white/30 text-xs mt-2">Máximo 100 keys por generación</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full bg-white text-black font-bold py-3.5 rounded-xl hover:bg-white/90 transition-all text-sm tracking-wider uppercase disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
          {loading ? "Generando..." : "Generar Keys"}
        </button>
      </div>

      {generatedKeys.length > 0 && (
        <div className="mt-6 bg-white/[0.04] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold text-sm">
              Keys Generadas ({generatedKeys.length}) · {durationLabel}
            </h3>
            <button
              onClick={copyAll}
              className="text-xs text-white/50 hover:text-white transition-colors flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5"
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              {copied === "all" ? "¡Copiadas!" : "Copiar Todas"}
            </button>
          </div>
          <p className="text-white/30 text-xs mb-3">Toca cualquier key para copiarla</p>
          <div className="space-y-2">
            {generatedKeys.map((key, i) => (
              <button
                key={i}
                onClick={() => copyKey(key)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all cursor-pointer ${
                  copied === key
                    ? "bg-green-500/10 border-green-500/30"
                    : "bg-white/5 border-white/10 hover:border-white/25 hover:bg-white/8 active:scale-[0.99]"
                }`}
              >
                <span className="font-mono text-white text-sm tracking-widest">{key}</span>
                <span className={`flex items-center gap-1 text-xs font-medium transition-all ${copied === key ? "text-green-400" : "text-white/30"}`}>
                  {copied === key ? (
                    <>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                      Copiado
                    </>
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Copiar
                    </>
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
