"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  Calendar,
  CalendarPlus,
  Check,
  Code2,
  Coffee,
  Copy,
  CreditCard,
  ExternalLink,
  Gift,
  Heart,
  MapPin,
  Map as MapIcon,
  Navigation,
  Share2,
  Utensils,
  X,
} from "lucide-react";
import {
  BocaCrestIcon,
  MinecraftCakeIcon,
  MinecraftGrassIcon,
  StardewJunimoIcon,
} from "@/components/DamiIcons";
import { EVENT_CONFIG, type GiftItem } from "@/config/event";
import type { GiftStateMap } from "@/lib/gifts-store";

const LOCAL_TOKENS_KEY = "dami_bday_tokens_v1";
const LOCAL_FALLBACK_STATE_KEY = "dami_bday_gifts_local_v1";

interface CountdownParts {
  status: "upcoming" | "today" | "past";
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface PendingModal {
  action: "reserve" | "release";
  gift: GiftItem;
}

function getLocalTokens(): Record<string, string> {
  try {
    const raw = localStorage.getItem(LOCAL_TOKENS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function saveLocalToken(giftId: string, token: string | null) {
  try {
    const current = getLocalTokens();
    if (token) current[giftId] = token;
    else delete current[giftId];
    localStorage.setItem(LOCAL_TOKENS_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
}

function getLocalFallbackMap(): Record<string, { reserved: boolean; token?: string }> {
  try {
    const raw = localStorage.getItem(LOCAL_FALLBACK_STATE_KEY);
    return raw
      ? (JSON.parse(raw) as Record<string, { reserved: boolean; token?: string }>)
      : {};
  } catch {
    return {};
  }
}

function saveLocalFallbackMap(
  next: Record<string, { reserved: boolean; token?: string }>
) {
  try {
    localStorage.setItem(LOCAL_FALLBACK_STATE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

function buildLocalGiftStates(): GiftStateMap {
  const stored = getLocalFallbackMap();
  const tokens = getLocalTokens();
  const map: GiftStateMap = {};
  for (const gift of EVENT_CONFIG.gifts) {
    const item = stored[gift.id];
    const reserved = Boolean(item?.reserved);
    map[gift.id] = {
      reserved,
      ownedByCaller: Boolean(
        reserved && item?.token && tokens[gift.id] === item.token
      ),
    };
  }
  return map;
}

function generateDeviceToken(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `tok-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function formatUtcCompact(isoString: string): string {
  return new Date(isoString)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

function computeCountdown(startIso: string, endIso: string): CountdownParts {
  const now = Date.now();
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();

  if (now >= end) {
    return { status: "past", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  if (now >= start) {
    return { status: "today", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diffSec = Math.floor((start - now) / 1000);
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;

  return { status: "upcoming", days, hours, minutes, seconds };
}

export default function BirthdayInvite({
  initialGifts,
  initialMode,
}: {
  initialGifts: GiftStateMap;
  initialMode: "shared" | "local";
}) {
  const [giftStates, setGiftStates] = useState<GiftStateMap>(initialGifts);
  const [storageMode, setStorageMode] = useState<"shared" | "local">(initialMode);
  const [loadingGifts, setLoadingGifts] = useState(true);
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);

  const [showMap, setShowMap] = useState(false);
  const [photoZoomed, setPhotoZoomed] = useState(false);
  const [aliasCopied, setAliasCopied] = useState(false);

  const [pendingModal, setPendingModal] = useState<PendingModal | null>(null);
  const [submittingModal, setSubmittingModal] = useState(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyBtnRef = useRef<HTMLButtonElement | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg(null);
    }, 2800);
  }, []);

  const refreshGifts = useCallback(async () => {
    try {
      const tokens = getLocalTokens();
      const res = await fetch("/api/gifts", {
        method: "GET",
        headers: {
          "x-gift-tokens": JSON.stringify(tokens),
        },
        cache: "no-store",
      });

      if (!res.ok) throw new Error("Error cargando regalos");
      const data = (await res.json()) as {
        mode: "shared" | "local";
        gifts: GiftStateMap;
      };

      setStorageMode(data.mode);
      if (data.mode === "local") {
        setGiftStates(buildLocalGiftStates());
      } else {
        setGiftStates(data.gifts);
      }
    } catch {
      setStorageMode("local");
      setGiftStates(buildLocalGiftStates());
    } finally {
      setLoadingGifts(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      if (!active) return;
      await refreshGifts();
    };

    const initialTimer = setTimeout(() => {
      void load();
    }, 0);
    const interval = setInterval(() => {
      void load();
    }, 15000);
    const onFocus = () => {
      void load();
    };
    window.addEventListener("focus", onFocus);

    return () => {
      active = false;
      clearTimeout(initialTimer);
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [refreshGifts]);

  useEffect(() => {
    const tick = () =>
      setCountdown(computeCountdown(EVENT_CONFIG.startIso, EVENT_CONFIG.endIso));
    const initialTimer = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPendingModal(null);
        setPhotoZoomed(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const googleCalendarUrl = useMemo(() => {
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `${EVENT_CONFIG.title} (Cumple de Dami)`,
      dates: `${formatUtcCompact(EVENT_CONFIG.startIso)}/${formatUtcCompact(
        EVENT_CONFIG.endIso
      )}`,
      details: `17:00 hs Tarde con amigos. 21:00 hs Cena todos juntos. ${EVENT_CONFIG.foodNote} Recordá llevar DNI físico.`,
      location: `${EVENT_CONFIG.placeTitle}, ${EVENT_CONFIG.placeAddress}`,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }, []);

  const downloadIcs = useCallback(() => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Cumple Dami//Centenario 2027//ES",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:cumple-dami-20270109@centenario",
      `DTSTAMP:${formatUtcCompact(new Date().toISOString())}`,
      `DTSTART:${formatUtcCompact(EVENT_CONFIG.startIso)}`,
      `DTEND:${formatUtcCompact(EVENT_CONFIG.endIso)}`,
      `SUMMARY:${EVENT_CONFIG.title} (${EVENT_CONFIG.subtitle})`,
      `DESCRIPTION:17:00 hs Tarde con amigos. 21:00 hs Cena todos juntos. ${EVENT_CONFIG.foodNote} Recordá llevar DNI físico.`,
      `LOCATION:${EVENT_CONFIG.placeTitle}, ${EVENT_CONFIG.placeAddress}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cumple-dami-9-enero.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Evento descargado para tu calendario");
  }, [showToast]);

  const handleShare = useCallback(async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: `${EVENT_CONFIG.title} · Cumple de Dami`,
      text: `${EVENT_CONFIG.subtitle} en ${EVENT_CONFIG.placeTitle}`,
      url: shareUrl,
    };

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("¡Link de la invitación copiado!");
    } catch {
      showToast("Copiá el link desde la barra del navegador");
    }
  }, [showToast]);

  const launchConfetti = useCallback(
    (originEl: HTMLElement | null, customColors?: string[]) => {
      if (!originEl) return;
      const rect = originEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const colors = customColors ?? [
        "#1F51B5",
        "#F7C948",
        "#EE6C4D",
        "#FFFFFF",
        "#5FA8D3",
      ];

      for (let i = 0; i < 18; i++) {
        const piece = document.createElement("span");
        piece.className = "confetti-piece";
        const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.4;
        const dist = 55 + Math.random() * 85;
        piece.style.left = `${cx}px`;
        piece.style.top = `${cy}px`;
        piece.style.backgroundColor = colors[i % colors.length];
        piece.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
        piece.style.setProperty("--ty", `${Math.sin(angle) * dist - 30}px`);
        piece.style.setProperty("--rot", `${(Math.random() - 0.5) * 540}deg`);
        document.body.appendChild(piece);
        setTimeout(() => piece.remove(), 1150);
      }
    },
    []
  );

  const handleCopyAlias = useCallback(async () => {
    const alias = EVENT_CONFIG.alias;
    const markCopied = () => {
      setAliasCopied(true);
      showToast("¡Alias copiado! Gracias por la onda");
      launchConfetti(copyBtnRef.current);
      setTimeout(() => setAliasCopied(false), 2400);
    };

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(alias);
        markCopied();
        return;
      }
    } catch {
      // Fallback below
    }

    try {
      const temp = document.createElement("textarea");
      temp.value = alias;
      temp.setAttribute("readonly", "");
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(temp);
      if (ok) {
        markCopied();
        return;
      }
    } catch {
      // Ignore
    }

    showToast("Copiá el alias manualmente");
  }, [launchConfetti, showToast]);

  const handleConfirmModal = useCallback(async () => {
    if (!pendingModal) return;
    const { action, gift } = pendingModal;
    setSubmittingModal(true);

    try {
      if (storageMode === "local") {
        const localMap = getLocalFallbackMap();
        const tokens = getLocalTokens();

        if (action === "reserve") {
          if (localMap[gift.id]?.reserved) {
            throw new Error("Ese regalo ya está reservado.");
          }
          const newToken = generateDeviceToken();
          localMap[gift.id] = { reserved: true, token: newToken };
          saveLocalFallbackMap(localMap);
          saveLocalToken(gift.id, newToken);
          setGiftStates(buildLocalGiftStates());
          showToast("¡Listo! Ya quedó reservado");
        } else {
          if (localMap[gift.id]?.token !== tokens[gift.id]) {
            throw new Error("Solo se puede liberar desde el dispositivo que reservó.");
          }
          delete localMap[gift.id];
          saveLocalFallbackMap(localMap);
          saveLocalToken(gift.id, null);
          setGiftStates(buildLocalGiftStates());
          showToast("Reserva liberada");
        }
        setPendingModal(null);
        return;
      }

      const tokens = getLocalTokens();
      const token =
        action === "reserve" ? generateDeviceToken() : tokens[gift.id] || "";

      const res = await fetch("/api/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          giftId: gift.id,
          token,
        }),
      });

      const payload = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok) {
        throw new Error(payload.error || "No se pudo completar la acción.");
      }

      if (action === "reserve") {
        saveLocalToken(gift.id, token);
        showToast("¡Listo! Ya quedó reservado");
      } else {
        saveLocalToken(gift.id, null);
        showToast("Reserva liberada");
      }

      await refreshGifts();
      setPendingModal(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "No se pudo completar la acción."
      );
      await refreshGifts();
    } finally {
      setSubmittingModal(false);
    }
  }, [pendingModal, refreshGifts, showToast, storageMode]);

  return (
    <>
      <div className="bg-blob-sun" aria-hidden="true" />
      <div className="bg-blob-sky" aria-hidden="true" />
      <div className="bg-blob-coral" aria-hidden="true" />

      {/* Detalles sutiles flotantes (código + pixel art) en márgenes */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        <span className="absolute left-4 top-10 hidden font-mono text-xs font-bold text-cobalt/20 sm:block">
          &lt;Cumple year=&#123;2027&#125; /&gt;
        </span>
        <span className="absolute right-6 top-28 hidden font-mono text-xs font-bold text-ink/15 md:block">
          &#123; ...amigos, familia &#125;
        </span>
        <div className="absolute left-6 bottom-24 hidden opacity-35 sm:block">
          <MinecraftGrassIcon className="h-7 w-7 rotate-[-8deg]" />
        </div>
        <div className="absolute right-8 bottom-16 hidden opacity-40 sm:block">
          <StardewJunimoIcon className="h-7 w-7 rotate-[8deg]" />
        </div>
      </div>

      <main className="relative z-10 mx-auto w-full max-w-lg px-4 py-8 sm:px-6 sm:py-12">
        {/* ============================================================
            HERO CON FOTO POLAROID REAL
           ============================================================ */}
        <header className="text-center">
          <div className="relative mx-auto mb-7 inline-block">
            <div
              className="polaroid-tape pointer-events-none absolute -top-3 left-1/2 z-20 h-6 w-20 -translate-x-1/2 rounded-sm"
              aria-hidden="true"
            />

            <div
              className="absolute -right-5 top-4 z-20 flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-white bg-sun text-ink shadow-md"
              style={{ transform: "rotate(10deg)" }}
              aria-hidden="true"
            >
              <span className="font-display text-lg font-extrabold leading-none">
                {EVENT_CONFIG.badgeDay}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider leading-tight">
                {EVENT_CONFIG.badgeMonth}
              </span>
            </div>

            <div
              className="absolute -bottom-3.5 -left-5 z-20 rounded-full border-2 border-white bg-coral px-3 py-1 text-[11px] font-bold tracking-wide text-white shadow-md"
              style={{ transform: "rotate(-8deg)" }}
              aria-hidden="true"
            >
              {EVENT_CONFIG.badgeYear}
            </div>

            {/* Sticker Escudito de Boca en la esquina inferior derecha de la Polaroid */}
            <div
              className="absolute -bottom-3 -right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border-2 border-cream-dark bg-white shadow-md"
              style={{ transform: "rotate(9deg)" }}
              title="Boca Juniors"
              aria-hidden="true"
            >
              <BocaCrestIcon className="h-7 w-7" />
            </div>

            <button
              type="button"
              onClick={() => setPhotoZoomed(true)}
              aria-label="Ampliar foto de Dami"
              className="polaroid relative block w-[224px] cursor-zoom-in rounded-xl border border-cream-dark bg-white p-2.5 pb-4 text-left sm:w-[248px]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-gradient-to-br from-cobalt-soft via-cream to-sun-soft">
                <Image
                  src={EVENT_CONFIG.photoUrl}
                  alt={EVENT_CONFIG.photoAlt}
                  fill
                  priority
                  sizes="(max-width: 640px) 224px, 248px"
                  className="object-cover object-[50%_75%] scale-[1.18] origin-[50%_40%]"
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between pl-4 pr-3">
                <span className="font-display text-xs font-bold tracking-tight text-ink">
                  {EVENT_CONFIG.polaroidCaption}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-cobalt-soft px-1.5 py-0.5 font-mono text-[10px] font-bold text-cobalt">
                  &lt;/&gt;
                </span>
              </div>
            </button>
          </div>

          <h1 className="font-display text-[2.25rem] font-extrabold leading-[1.08] tracking-tight text-cobalt sm:text-[2.65rem]">
            {EVENT_CONFIG.title}
          </h1>
          <p className="mt-2.5 text-[15px] font-semibold text-ink/80">
            {EVENT_CONFIG.subtitle}
          </p>

          {/* Cuenta regresiva en vivo */}
          <div className="mt-5">
            {countdown?.status === "today" ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-coral/30 bg-coral-soft px-4 py-2 text-xs font-extrabold text-coral shadow-sm">
                <span className="h-2 w-2 animate-pulse rounded-full bg-coral" />
                ¡Es hoy! Nos vemos en el camping
              </div>
            ) : countdown?.status === "past" ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-cream-dark bg-white px-4 py-2 text-xs font-bold text-muted shadow-sm">
                ¡Gracias por haber venido!
              </div>
            ) : (
              <div
                aria-label="Cuenta regresiva hasta el cumpleaños"
                className="mx-auto inline-grid grid-cols-4 gap-2 rounded-2xl border border-cream-dark bg-white/95 p-2 shadow-sm"
              >
                {[
                  { label: "Días", value: countdown?.days ?? "--" },
                  { label: "Hs", value: countdown?.hours ?? "--" },
                  { label: "Min", value: countdown?.minutes ?? "--" },
                  { label: "Seg", value: countdown?.seconds ?? "--" },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="flex min-w-[58px] flex-col items-center rounded-xl bg-cream px-2 py-1.5"
                  >
                    <span className="font-display text-lg font-extrabold leading-none text-cobalt tabular-nums">
                      {typeof unit.value === "number"
                        ? String(unit.value).padStart(2, "0")
                        : unit.value}
                    </span>
                    <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Acceso directo sutil a la lista de regalos */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <a
              href="#detalles"
              className="inline-flex items-center gap-1.5 rounded-full border border-cream-dark bg-white px-3.5 py-1.5 text-xs font-bold text-ink transition hover:border-cobalt/40 hover:text-cobalt"
            >
              <MapPin className="h-3.5 w-3.5 text-cobalt" aria-hidden="true" />
              Lugar y horarios
            </a>
            <a
              href="#regalos"
              className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/15 bg-cobalt-soft px-3.5 py-1.5 text-xs font-bold text-cobalt transition hover:bg-cobalt hover:text-white"
            >
              <Gift className="h-3.5 w-3.5" aria-hidden="true" />
              Lista de regalos
            </a>
          </div>
        </header>

        {/* ============================================================
            DETALLES DEL EVENTO
           ============================================================ */}
        <section
          id="detalles"
          aria-label="Detalles del cumpleaños"
          className="mt-8 space-y-4 scroll-mt-6"
        >
          {/* Lugar + mapa + calendario + compartir */}
          <div className="rounded-3xl border border-cream-dark bg-white p-5 shadow-[0_8px_24px_-12px_rgba(31,81,181,0.12)] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-cobalt-soft text-cobalt">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-cobalt">
                    Dónde nos vemos
                  </p>
                  <h2 className="mt-0.5 font-display text-lg font-bold leading-snug text-ink">
                    {EVENT_CONFIG.placeTitle}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {EVENT_CONFIG.placeAddress}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleShare}
                title="Compartir invitación"
                aria-label="Compartir invitación"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cream-dark bg-cream text-ink transition hover:border-cobalt/40 hover:text-cobalt active:scale-95"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <a
                href={EVENT_CONFIG.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-cobalt px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-cobalt-dark active:scale-[0.98]"
              >
                <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                Cómo llegar (Maps)
              </a>
              <button
                type="button"
                onClick={() => setShowMap((v) => !v)}
                aria-expanded={showMap}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-cream-dark bg-cream px-4 py-3 text-sm font-bold text-ink transition hover:border-cobalt/40 hover:bg-cobalt-soft/60 active:scale-[0.98]"
              >
                <MapIcon className="h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
                {showMap ? "Ocultar mapa" : "Ver mapa acá"}
              </button>
            </div>

            {showMap && (
              <div className="mt-4 overflow-hidden rounded-2xl border border-cream-dark bg-cream">
                <iframe
                  title={`Mapa de ${EVENT_CONFIG.placeTitle}`}
                  src={EVENT_CONFIG.mapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-56 w-full border-0"
                />
              </div>
            )}

            {/* Botones de calendario */}
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <a
                href={googleCalendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-cream-dark bg-cream/70 px-3 py-2.5 text-xs font-bold text-ink transition hover:border-cobalt/40 hover:bg-cobalt-soft/50"
              >
                <CalendarPlus className="h-3.5 w-3.5 shrink-0 text-cobalt" aria-hidden="true" />
                Google Calendar
              </a>
              <button
                type="button"
                onClick={downloadIcs}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-cream-dark bg-cream/70 px-3 py-2.5 text-xs font-bold text-ink transition hover:border-cobalt/40 hover:bg-cobalt-soft/50"
              >
                <Calendar className="h-3.5 w-3.5 shrink-0 text-cobalt" aria-hidden="true" />
                Agendar (.ics)
              </button>
            </div>
          </div>

          {/* Horarios / Plan tranqui */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {EVENT_CONFIG.schedules.map((block) => {
              const isSun = block.accent === "sun";
              return (
                <div
                  key={block.time}
                  className="rounded-3xl border border-cream-dark bg-white p-5 shadow-[0_8px_24px_-12px_rgba(31,81,181,0.1)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 font-display text-sm font-extrabold ${
                        isSun
                          ? "bg-sun-soft text-ink"
                          : "bg-coral-soft text-coral"
                      }`}
                    >
                      {block.time}
                    </span>
                    {isSun ? (
                      <div className="flex items-center gap-1.5">
                        <StardewJunimoIcon className="h-4.5 w-4.5" />
                        <Coffee className="h-4 w-4 text-muted" aria-hidden="true" />
                      </div>
                    ) : (
                      <MinecraftCakeIcon className="h-5 w-5" />
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-cobalt">
                    {block.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {block.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Recordatorios importantes */}
          <div className="rounded-3xl border border-cream-dark bg-white p-5 shadow-[0_8px_24px_-12px_rgba(31,81,181,0.1)] sm:p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-sun-soft text-ink">
                  <Utensils className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-ink">
                    Bebida
                  </h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">
                    {EVENT_CONFIG.foodNote}
                  </p>
                </div>
              </div>

              <div className="h-px bg-cream-dark" />

              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-coral-soft text-coral">
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-ink">
                    Ingreso al predio
                  </h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">
                    {EVENT_CONFIG.dniNotePrefix}
                    <strong className="font-semibold text-ink">
                      {EVENT_CONFIG.dniNoteStrong}
                    </strong>
                    {EVENT_CONFIG.dniNoteSuffix}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-cream-dark pt-3.5">
              {["DNI físico", "Traé tu bebida"].map(
                (chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold text-muted"
                  >
                    <Check className="h-3 w-3 text-cobalt" aria-hidden="true" />
                    {chip}
                  </span>
                )
              )}
            </div>
          </div>
        </section>

        {/* Separador */}
        <div className="my-8 flex items-center justify-center gap-2" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-sun" />
          <span className="h-1.5 w-8 rounded-full bg-cobalt/20" />
          <span className="h-1.5 w-1.5 rounded-full bg-coral" />
        </div>

        {/* ============================================================
            LISTA DE REGALOS EN CONJUNTO CON LA INVITACIÓN
           ============================================================ */}
        <section
          id="regalos"
          aria-labelledby="wishlist-title"
          className="scroll-mt-6"
        >
          <div className="rounded-3xl border border-cream-dark bg-white/90 p-5 shadow-sm backdrop-blur-sm sm:p-6">
            <div className="text-center">
              <div className="inline-flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-soft px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-cobalt">
                  <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                  Opcional
                </span>
                <span className="rounded-full border border-cream-dark bg-cream px-2.5 py-0.5 font-mono text-[10px] font-semibold text-muted">
                  {"// wishlist.json"}
                </span>
              </div>
              <h2
                id="wishlist-title"
                className="mt-2.5 font-display text-2xl font-extrabold text-ink"
              >
                {EVENT_CONFIG.wishlistHeading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {EVENT_CONFIG.wishlistIntro}
              </p>
            </div>

            <div className="mt-5 space-y-3.5">
              {/* Regalos reservables */}
              <div className="space-y-3">
                {EVENT_CONFIG.gifts.map((gift) => {
                  const state = giftStates[gift.id] ?? {
                    reserved: false,
                    ownedByCaller: false,
                  };
                  const isReserved = state.reserved;
                  const canRelease = state.ownedByCaller;

                  return (
                    <article
                      key={gift.id}
                      className={`rounded-2xl border border-cream-dark p-4 transition ${
                        isReserved ? "bg-cream/60" : "bg-cream/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                          {gift.category && (
                            <span className="mb-1 inline-block text-[10px] font-bold uppercase tracking-wider text-muted">
                              {gift.category}
                            </span>
                          )}
                          <h3
                            className={`font-display text-[15.5px] font-bold leading-snug text-ink ${
                              isReserved
                                ? "line-through decoration-muted/60 opacity-80"
                                : ""
                            }`}
                          >
                            {gift.title}
                          </h3>
                        </div>

                        <div className="shrink-0">
                          {isReserved ? (
                            canRelease ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-sun-soft px-2.5 py-0.5 text-[11px] font-bold text-ink">
                                Reservado por vos
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-full bg-cream-dark px-2.5 py-0.5 text-[11px] font-bold text-muted">
                                Ya reservado
                              </span>
                            )
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-cobalt-soft px-2.5 py-0.5 text-[11px] font-bold text-cobalt">
                              <span className="h-1.5 w-1.5 rounded-full bg-cobalt" />
                              Disponible
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
                        {gift.description}
                      </p>
                      <p className="mt-1.5 text-xs font-semibold text-cobalt">
                        {gift.priceEstimate}
                      </p>

                      {loadingGifts && !isReserved ? (
                        <div className="mt-3.5 h-10 animate-pulse rounded-xl bg-cream-dark/50" />
                      ) : !isReserved ? (
                        <div className="mt-3.5 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setPendingModal({ action: "reserve", gift })
                            }
                            className="inline-flex flex-1 items-center justify-center rounded-xl bg-cobalt px-4 py-2.5 text-sm font-bold text-white transition hover:bg-cobalt-dark active:scale-[0.98]"
                          >
                            Lo reservo yo
                          </button>
                          <a
                            href={gift.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cream-dark bg-white px-3.5 py-2.5 text-xs font-bold text-ink transition hover:border-cobalt/40"
                          >
                            Ver producto
                            <ExternalLink
                              className="h-3.5 w-3.5 text-muted"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      ) : canRelease ? (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-cream-dark pt-2.5">
                          <span className="text-xs text-muted">
                            Reservado desde este dispositivo.
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingModal({ action: "release", gift })
                            }
                            className="text-xs font-bold text-coral underline decoration-coral/50 underline-offset-2 transition hover:text-ink"
                          >
                            ¿Te equivocaste? Liberar reserva
                          </button>
                        </div>
                      ) : (
                        <p className="mt-2.5 text-xs font-medium text-muted">
                          Alguien ya eligió esta idea.
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>

              <p className="px-1 text-center text-xs leading-relaxed text-muted">
                Sin iniciar sesión: las reservas son anónimas para que siga siendo sorpresa (nadie ve tu nombre).
              </p>

              {/* Tarjeta libre */}
              <article className="rounded-2xl border border-dashed border-coral/45 bg-coral-soft/45 p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-coral shadow-sm">
                    <Heart className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-[15px] font-bold leading-snug text-ink">
                      {EVENT_CONFIG.freeGiftTitle}
                    </h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-muted">
                      {EVENT_CONFIG.freeGiftDescription}
                    </p>
                  </div>
                </div>
              </article>

              {/* Tarjeta destacada: Alias / Placa de video */}
              <article className="relative overflow-hidden rounded-3xl bg-cobalt p-5 text-white shadow-md sm:p-6">
                <div
                  className="pointer-events-none absolute -right-8 -top-8 flex h-28 w-28 items-end justify-start rounded-full bg-sun/25 pb-5 pl-5"
                  aria-hidden="true"
                >
                  <span className="font-mono text-sm font-extrabold text-sun/60">
                    &#123; &#125;
                  </span>
                </div>

                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-sun px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-ink">
                      Aporte libre
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sun">
                      <Code2 className="h-3 w-3" aria-hidden="true" />
                      gpu.fps++
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-xl font-extrabold text-white">
                    {EVENT_CONFIG.gpuTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/90">
                    {EVENT_CONFIG.gpuDescription}
                  </p>

                  <div className="mt-4 rounded-2xl border border-white/20 bg-white/10 p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-sun">
                      Alias
                    </p>
                    <p className="mt-0.5 truncate font-display text-lg font-bold tracking-wide text-white">
                      {EVENT_CONFIG.alias}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 border-t border-white/15 pt-2 text-xs text-white/80">
                      <span>
                        Titular:{" "}
                        <strong className="font-semibold text-white">
                          {EVENT_CONFIG.aliasHolder}
                        </strong>
                      </span>
                      <span>
                        Entidad:{" "}
                        <strong className="font-semibold text-white">
                          {EVENT_CONFIG.aliasBank}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <button
                    ref={copyBtnRef}
                    type="button"
                    onClick={handleCopyAlias}
                    className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-sun px-4 py-3 text-sm font-extrabold text-ink shadow-sm transition hover:brightness-105 active:scale-[0.98]"
                  >
                    {aliasCopied ? (
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{aliasCopied ? "¡Alias copiado!" : "Copiar alias"}</span>
                  </button>
                </div>
              </article>
            </div>
          </div>
        </section>

        <footer className="mt-10 text-center">
          <div className="mb-3 flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={(e) => {
                launchConfetti(e.currentTarget, ["#153E90", "#F7C948", "#FFFFFF"]);
                showToast("¡Dale Boca! 💙💛");
              }}
              title="Boca Juniors"
              aria-label="Boca Juniors"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-cream-dark bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-cobalt/40 active:scale-95"
            >
              <BocaCrestIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                launchConfetti(e.currentTarget, ["#1F51B5", "#5FA8D3", "#F7C948"]);
                showToast("console.log('¡Sale cumple!');");
              }}
              title="Programación"
              aria-label="Programación"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-cream-dark bg-white font-mono text-xs font-extrabold text-cobalt shadow-xs transition hover:-translate-y-0.5 hover:border-cobalt/40 active:scale-95"
            >
              &lt;/&gt;
            </button>
            <button
              type="button"
              onClick={(e) => {
                launchConfetti(e.currentTarget, ["#63AA39", "#79C447", "#7B502A"]);
                showToast("Modo creativo activado ⛏️");
              }}
              title="Minecraft"
              aria-label="Minecraft"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-cream-dark bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-cobalt/40 active:scale-95"
            >
              <MinecraftGrassIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                launchConfetti(e.currentTarget, ["#77D14E", "#F7C948", "#9B5DE5"]);
                showToast("¡Un Junimo te espera en el quincho! 🌟");
              }}
              title="Stardew Valley"
              aria-label="Stardew Valley"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-cream-dark bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-cobalt/40 active:scale-95"
            >
              <StardewJunimoIcon className="h-5 w-5" />
            </button>
          </div>

          <p className="font-display text-sm font-bold text-cobalt">
            {EVENT_CONFIG.footerText}
          </p>
          {storageMode === "local" && !loadingGifts && (
            <p className="mt-1.5 text-[10px] font-medium text-muted">
              Modo local activo (para sincronizar entre celulares, conectá Upstash Redis en Vercel).
            </p>
          )}
        </footer>
      </main>

      {/* ============================================================
          LIGHTBOX FOTO HERO
         ============================================================ */}
      {photoZoomed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/75 p-4 backdrop-blur-xs"
          onClick={() => setPhotoZoomed(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Foto ampliada de Dami"
        >
          <div
            className="relative w-full max-w-sm overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPhotoZoomed(false)}
              aria-label="Cerrar foto"
              className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-ink/70 text-white transition hover:bg-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="relative aspect-[4/5] w-full">
              <Image
                src={EVENT_CONFIG.photoUrl}
                alt={EVENT_CONFIG.photoAlt}
                fill
                sizes="384px"
                className="object-cover object-[50%_75%] scale-[1.18] origin-[50%_40%]"
              />
            </div>
            <p className="py-2.5 text-center font-display text-sm font-bold text-ink">
              {EVENT_CONFIG.polaroidCaption}
            </p>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL DE CONFIRMACIÓN (RESERVAR / LIBERAR)
         ============================================================ */}
      {pendingModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-4 backdrop-blur-[2px] sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          onClick={() => !submittingModal && setPendingModal(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-cream-dark bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="modal-title"
              className="font-display text-xl font-extrabold text-cobalt"
            >
              {pendingModal.action === "reserve"
                ? "Confirmar reserva"
                : "Liberar reserva"}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              {pendingModal.action === "reserve"
                ? `¿Querés reservar "${pendingModal.gift.title}"? Va a figurar como reservado para que nadie más lo compre. Es anónimo y si te equivocás lo podés liberar desde este dispositivo.`
                : `¿Querés volver a marcar "${pendingModal.gift.title}" como disponible para que otra persona pueda elegirlo?`}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={submittingModal}
                onClick={() => setPendingModal(null)}
                className="inline-flex items-center justify-center rounded-2xl border border-cream-dark bg-cream px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-cream-dark/60 disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={submittingModal}
                onClick={handleConfirmModal}
                className={`inline-flex items-center justify-center rounded-2xl px-5 py-2.5 text-sm font-bold text-white transition disabled:opacity-60 ${
                  pendingModal.action === "reserve"
                    ? "bg-cobalt hover:bg-cobalt-dark"
                    : "bg-coral hover:brightness-105"
                }`}
              >
                {submittingModal
                  ? "Guardando..."
                  : pendingModal.action === "reserve"
                  ? "Sí, lo reservo"
                  : "Sí, liberar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white shadow-lg transition-all duration-200 ${
          toastMsg
            ? "translate-y-0 opacity-100"
            : "translate-y-3 opacity-0"
        }`}
      >
        {toastMsg ?? ""}
      </div>
    </>
  );
}
