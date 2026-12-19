"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import { Alert, Button, Card, Checkbox, DatePicker, InputNumber, Select, Switch, Tag, Tooltip } from "antd";
import {
  ClockCircleOutlined,
  InfoCircleOutlined,
  PauseCircleOutlined,
  PlusCircleOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { createWorkShift, updateWorkShift } from "./shifts-actions";
import { computePay } from "@/lib/pay";
import { brutToNet } from "@/lib/salary";

const eur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export type ShiftEconomy = {
  rate: number;
  nightMult: number;
  sundayMult: number;
  holidayMult: number;
  nightStart: number;
  nightEnd: number;
  overtimeMult: number;
  netRatio: number;
};

export type ShiftInitial = {
  date: string;
  startTime: string;
  endTime: string;
  endsNextDay: boolean;
  breakMinutes: string;
  overtimeHours: string;
};

const TYPES = [
  { key: "jour", label: "Journée", sub: "08h → 20h", start: "08:00", end: "20:00", night: false },
  { key: "nuit", label: "Nuit", sub: "20h → 08h", start: "20:00", end: "08:00", night: true },
  { key: "nuit2", label: "Nuit → lendemain", sub: "19h → 07h (J+1)", start: "19:00", end: "07:00", night: true },
  { key: "custom", label: "Personnalisée", sub: "Horaires libres", start: "", end: "", night: false },
];

const TIME_OPTS: string[] = Array.from({ length: 96 }, (_, i) => {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(i / 4))}:${p((i % 4) * 15)}`;
});

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function hoursLabel(h: number) {
  const totalMin = Math.round(h * 60);
  const hh = Math.floor(totalMin / 60);
  const mm = totalMin % 60;
  if (hh === 0) return `${mm} min`;
  if (mm === 0) return `${hh}h`;
  return `${hh}h${String(mm).padStart(2, "0")}`;
}

function longDateLabel(date: string) {
  const parts = date.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return date;
  const s = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(parts[0], parts[1] - 1, parts[2])));
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function withFallback(value: string) {
  return TIME_OPTS.includes(value) ? TIME_OPTS : [value, ...TIME_OPTS];
}

function timeOptions(value: string) {
  return withFallback(value).map((v) => ({ value: v, label: v }));
}

export function ShiftForm({
  shiftId,
  initial,
  economy,
  showRepeatTile = false,
}: {
  shiftId?: string;
  initial?: ShiftInitial;
  economy: ShiftEconomy;
  showRepeatTile?: boolean;
}) {
  const isEdit = Boolean(shiftId);
  const today = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }, []);
  const [date, setDate] = useState(initial?.date ?? today);
  const [startTime, setStartTime] = useState(initial?.startTime ?? "08:00");
  const [endTime, setEndTime] = useState(initial?.endTime ?? "20:00");
  const [endsNextDay, setEndsNextDay] = useState(initial?.endsNextDay ?? false);
  const [breakMinutes, setBreakMinutes] = useState(initial?.breakMinutes ?? "20");
  const [overtimeInput, setOvertimeInput] = useState(initial?.overtimeHours ?? "0");
  const [recalcRate, setRecalcRate] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const overtimeHours = Math.max(0, parseFloat(overtimeInput.replace(",", ".")) || 0);

  const activeType = useMemo(() => {
    const found = TYPES.find((t) => t.key !== "custom" && t.start === startTime && t.end === endTime && t.night === endsNextDay);
    return found?.key ?? "custom";
  }, [startTime, endTime, endsNextDay]);

  function applyType(key: string) {
    const t = TYPES.find((x) => x.key === key);
    if (!t || t.key === "custom") return;
    setStartTime(t.start);
    setEndTime(t.end);
    setEndsNextDay(t.night);
  }

  // Même calcul que le serveur (computePay), avec le taux en vigueur.
  const estimate = useMemo(() => {
    if (!date || !startTime || !endTime) return null;
    const dp = date.split("-").map(Number);
    const sp = startTime.split(":").map(Number);
    const ep = endTime.split(":").map(Number);
    if ([...dp, ...sp, ...ep].some((n) => !Number.isFinite(n))) return null;
    const start = new Date(Date.UTC(dp[0], dp[1] - 1, dp[2], sp[0], sp[1], 0));
    const endDay = new Date(Date.UTC(dp[0], dp[1] - 1, dp[2]));
    if (endsNextDay) endDay.setUTCDate(endDay.getUTCDate() + 1);
    const end = new Date(Date.UTC(endDay.getUTCFullYear(), endDay.getUTCMonth(), endDay.getUTCDate(), ep[0], ep[1], 0));
    if (!(end > start)) return null;
    const pay = computePay(start, end, economy.rate, {
      nightMult: economy.nightMult,
      sundayMult: economy.sundayMult,
      holidayMult: economy.holidayMult,
      nightStart: economy.nightStart,
      nightEnd: economy.nightEnd,
      overtimeMult: economy.overtimeMult,
    }, overtimeHours);
    return {
      ...pay,
      base: (pay.totalHours - pay.overtimeHours) * economy.rate,
      hsPay: pay.overtimeHours * economy.rate * (1 + economy.overtimeMult),
      nightBonus: pay.nightHours * economy.rate * economy.nightMult,
      sundayBonus: pay.sundayHours * economy.rate * economy.sundayMult,
      holidayBonus: pay.holidayHours * economy.rate * economy.holidayMult,
      net: brutToNet(pay.estimatedPay, economy.netRatio),
    };
  }, [date, startTime, endTime, endsNextDay, overtimeHours, economy]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setIsError(false);

    const parsedBreak = parseInt(breakMinutes || "0", 10);
    if (isNaN(parsedBreak) || parsedBreak < 0) {
      setIsError(true);
      setMessage("La pause doit être un nombre positif ou nul.");
      return;
    }
    if (!date || !startTime || !endTime) {
      setIsError(true);
      setMessage("Merci de renseigner la date et les heures.");
      return;
    }

    startTransition(async () => {
      try {
        const payload = { date, startTime, endTime, endsNextDay, breakMinutes: parsedBreak, overtimeHours };
        if (isEdit && shiftId) {
          await updateWorkShift(shiftId, payload);
          setIsError(false);
          setMessage(`Vacation mise à jour : ${estimate ? hoursLabel(estimate.totalHours) : "durée calculée"} (pause incluse).`);
        } else {
          await createWorkShift(payload);
          setIsError(false);
          setMessage(`Vacation créée : ${estimate ? hoursLabel(estimate.totalHours) : "durée calculée"} (pause incluse).`);
          setDate(today);
          setStartTime("08:00");
          setEndTime("20:00");
          setEndsNextDay(false);
          setBreakMinutes("0");
          setOvertimeInput("0");
        }
      } catch (error) {
        console.error("Erreur lors de l'enregistrement de la vacation :", error);
        setIsError(true);
        setMessage(error instanceof Error ? error.message : "Une erreur est survenue lors de l'enregistrement de la vacation.");
      }
    });
  }

  const durationMin = estimate ? Math.round(estimate.totalHours * 60) : 0;
  const barPct = Math.max(4, Math.min(100, Math.round((durationMin / (12 * 60)) * 100)));
  const detected: string[] = [];
  if (estimate && estimate.sundayHours > 0) detected.push("Dimanche détecté – majoration appliquée automatiquement");
  if (estimate && estimate.nightHours > 0) detected.push("Nuit détectée – majoration appliquée automatiquement");
  if (estimate && estimate.holidayHours > 0) detected.push("Jour férié détecté – majoration appliquée automatiquement");
  if (estimate && estimate.overtimeHours > 0)
    detected.push(`${hoursLabel(estimate.overtimeHours)} supplémentaires retenues – majoration +${Math.round(economy.overtimeMult * 100)}%`);

  const sectionTitle = "text-[13px] font-semibold text-card-foreground";
  const numBadge = "text-accent-text font-bold";

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      {/* Formulaire */}
      <Card className="motion-safe:animate-[card-in_450ms_ease-out_both]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* 1. Type */}
          <section>
            <p className={sectionTitle}>
              <span className={numBadge}>1.</span> <span className="ml-1">Type de vacation</span>
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
              {TYPES.map((t) => {
                const active = activeType === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => applyType(t.key)}
                    aria-pressed={active}
                    className={`relative rounded-lg border p-3.5 text-left transition ${
                      active
                        ? "border-accent bg-accent/[0.06] shadow-[0_0_0_2px_rgba(249,115,22,0.12)]"
                        : "border-border bg-card hover:border-accent/50 hover:bg-muted/60"
                    }`}
                  >
                    {active && (
                      <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-on-accent">
                        ✓
                      </span>
                    )}
                    <span className="block text-[19px]">
                      {t.key === "jour" ? "☀️" : t.key === "custom" ? "🎚️" : t.key === "nuit2" ? "🌙→" : "🌙"}
                    </span>
                    <span className="mt-1 block text-[12.5px] font-bold text-card-foreground">{t.label}</span>
                    <span className="block text-[11px] text-muted-foreground">{t.sub}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Date et horaires */}
          <section>
            <p className={sectionTitle}>
              <span className={numBadge}>2.</span> <span className="ml-1">Date et horaires</span>
            </p>
            <div className="mt-3 max-w-[300px]">
              <DatePicker
                value={dayjs(date)}
                format="YYYY-MM-DD"
                allowClear={false}
                style={{ width: "100%" }}
                onChange={(d) => setDate(d ? d.format("YYYY-MM-DD") : today)}
              />
            </div>

            <div className="mt-3 grid items-center gap-2.5 sm:grid-cols-[1fr_auto_1fr]">
              <label className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2">
                <ClockCircleOutlined className="text-muted-foreground" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[10.5px] text-muted-foreground">Début</span>
                  <Select
                    value={startTime}
                    options={timeOptions(startTime)}
                    onChange={setStartTime}
                    variant="borderless"
                    className="w-full"
                    aria-label="Heure de début"
                  />
                </span>
              </label>
              <span className="hidden text-muted-foreground sm:block">
                <RightOutlined />
              </span>
              <label className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2">
                <ClockCircleOutlined className="text-muted-foreground" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[10.5px] text-muted-foreground">Fin{endsNextDay ? " (J+1)" : ""}</span>
                  <Select
                    value={endTime}
                    options={timeOptions(endTime)}
                    onChange={setEndTime}
                    variant="borderless"
                    className="w-full"
                    aria-label="Heure de fin"
                  />
                </span>
              </label>
            </div>

            <div className="mt-2.5 flex w-full items-center gap-3 rounded-lg border border-border bg-card px-4 py-2.5">
              <Switch
                size="small"
                checked={endsNextDay}
                onChange={setEndsNextDay}
                aria-pressed={endsNextDay}
              />
              <span className="text-[12px] text-card-foreground">
                Fin le lendemain <span className="text-muted-foreground">(nuit : ex. 20h → 08h)</span>
              </span>
            </div>

            {/* Barre visuelle */}
            <div className="mt-4">
              <div className="flex items-center gap-3">
                <span className="text-[16px]">☀️</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-accent to-[#fb923c] transition-all"
                    style={{ width: `${barPct}%` }}
                  />
                </div>
                <span className="text-[16px]">🌙</span>
              </div>
              <div className="mt-1.5 flex items-center text-[11.5px] text-muted-foreground">
                <span className="tnum">{startTime || "--:--"}</span>
                <span className="tnum mx-auto text-[14px] font-extrabold text-accent-text">
                  {estimate ? hoursLabel(estimate.totalHours) : "—"}
                </span>
                <span className="tnum">{endTime || "--:--"}</span>
              </div>
            </div>
          </section>

          {/* Pause */}
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-muted/50 px-4 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-card text-[14px] text-muted-foreground">
              <PauseCircleOutlined />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-bold text-card-foreground">Pause</span>
              <span className="block text-[10.5px] text-muted-foreground">(en minutes, rémunérée ou non)</span>
            </span>
            <InputNumber
              value={Number(breakMinutes) || 0}
              min={0}
              step={5}
              onChange={(v) => setBreakMinutes(v === null ? "0" : String(v))}
              className="w-[90px]"
              aria-label="Pause en minutes"
            />
            <span className="text-[11.5px] text-muted-foreground">min</span>
            <Tooltip title="La pause est toujours rémunérée (incluse dans le total)">
              <Tag color="orange" className="m-0 cursor-help">
                Rémunérée
              </Tag>
            </Tooltip>
          </div>

          {/* Heures supplémentaires */}
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-muted/50 px-4 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-card text-[14px] text-muted-foreground">
              <PlusCircleOutlined />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-bold text-card-foreground">Heures supplémentaires</span>
              <span className="block text-[10.5px] text-muted-foreground">
                dans cette vacation, payées +{Math.round(economy.overtimeMult * 100)}%
              </span>
            </span>
            <InputNumber
              value={Number(overtimeInput.replace(",", ".")) || 0}
              min={0}
              step={0.5}
              onChange={(v) => setOvertimeInput(v === null ? "0" : String(v))}
              className="w-[90px]"
              aria-label="Heures supplémentaires"
            />
            <span className="text-[11.5px] text-muted-foreground">h</span>
            {overtimeHours > 0 && estimate && (
              <Tooltip title="Les heures supplémentaires sont payées au taux majoré et comptent en plus">
                <Tag color="gold" className="tnum m-0 cursor-help">
                  +{eur.format(estimate.overtimePay)}
                </Tag>
              </Tooltip>
            )}
          </div>

          {isEdit && (
            <div className="rounded-lg border border-border bg-card p-4">
              <Checkbox
                checked={recalcRate}
                onChange={(e) => setRecalcRate(e.target.checked)}
              >
                <span className="text-[13px] font-semibold text-card-foreground">Recalculer au taux actuel</span>
              </Checkbox>
              <p className="mt-1 pl-6 text-[11.5px] text-muted-foreground">
                Décoché = garde le taux d&apos;origine (historique préservé).
              </p>
            </div>
          )}

          {/* 3. Options avancées */}
          <section>
            <p className={sectionTitle}>
              <span className={numBadge}>3.</span> <span className="ml-1">Options avancées</span>{" "}
              <span className="font-medium text-muted-foreground">(facultatif)</span>
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
              <Link
                href="/settings"
                className="rounded-lg border border-border bg-card p-3.5 transition hover:border-accent/50 hover:bg-muted/60"
              >
                <span className="block text-[16px]">👻</span>
                <span className="mt-1 block text-[12px] font-bold text-card-foreground">Majoration(s)</span>
                <span className="block text-[10.5px] text-muted-foreground">Dimanche, Nuit, Férié…</span>
              </Link>
              {[
                { icon: "📍", label: "Lieu", sub: "Site, chantier…" },
                { icon: "📝", label: "Commentaire", sub: "Ajouter une note…" },
              ].map((o) => (
                <span
                  key={o.label}
                  title="Bientôt disponible"
                  className="cursor-not-allowed rounded-lg border border-border bg-card p-3.5 opacity-60"
                >
                  <span className="block text-[16px]">{o.icon}</span>
                  <span className="mt-1 block text-[12px] font-bold text-card-foreground">
                    {o.label} <span className="ml-1 rounded bg-muted px-1.5 py-0.5 text-[9px] font-semibold text-muted-foreground">Bientôt</span>
                  </span>
                  <span className="block text-[10.5px] text-muted-foreground">{o.sub}</span>
                </span>
              ))}
              {showRepeatTile && (
                <a
                  href="#copier-vacation"
                  className="rounded-lg border border-border bg-card p-3.5 transition hover:border-accent/50 hover:bg-muted/60"
                >
                  <span className="block text-[16px]">🔁</span>
                  <span className="mt-1 block text-[12px] font-bold text-card-foreground">Répéter</span>
                  <span className="block text-[10.5px] text-muted-foreground">Même vacation plusieurs jours</span>
                </a>
              )}
            </div>
          </section>

          <div>
            <Button
              type="primary"
              htmlType="submit"
              loading={isPending}
              size="large"
              block
              className="h-11 text-[14px] font-semibold"
            >
              {isPending ? (isEdit ? "Mise à jour…" : "Création en cours…") : isEdit ? "Mettre à jour" : "Continuer"}
            </Button>
            <Link
              href="/calendar"
              className="mt-2 block text-center text-[12.5px] font-medium text-muted-foreground transition hover:text-accent-text"
            >
              Annuler
            </Link>
          </div>

          {message && (
            <Alert type={isError ? "error" : "success"} showIcon title={message} />
          )}
        </form>
      </Card>

      {/* Récapitulatif temps réel */}
      <aside className="flex min-w-0 flex-col gap-3">
        <Card
          className="motion-safe:animate-[card-in_500ms_ease-out_both]"
          title={
            <span className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-profit text-[13px] text-on-accent">
                🧾
              </span>
              Récapitulatif
            </span>
          }
          extra={<Tag color="green" className="m-0">Temps réel</Tag>}
        >
          <div className="flex flex-col gap-2">
            <div className="rounded-lg bg-muted p-3.5">
              <p className="flex items-center gap-2 text-[13px] font-bold text-card-foreground">
                ☀️ {longDateLabel(date)}
              </p>
              <p className="mt-0.5 pl-7 text-[11px] text-muted-foreground">
                {endsNextDay ? "Vacation de nuit" : "Vacation de jour"}
              </p>
            </div>
            <div className="rounded-lg bg-muted p-3.5">
              <p className="tnum flex items-center gap-2 text-[13px] font-bold text-card-foreground">
                🕐 {startTime || "--:--"} → {endTime || "--:--"}
                {endsNextDay ? " (+1j)" : ""}
              </p>
              <p className="mt-0.5 pl-7 text-[11px] text-muted-foreground">
                {estimate ? `${hoursLabel(estimate.totalHours)} travaillées` : "—"}
              </p>
            </div>
            <div className="rounded-lg bg-muted p-3.5">
              <p className="flex items-center gap-2 text-[13px] font-bold text-card-foreground">⏸ Pause</p>
              <p className="mt-0.5 pl-7 text-[11px] text-muted-foreground">{breakMinutes || "0"} min (rémunérée)</p>
            </div>

            <div className="flex items-center gap-3 rounded-lg bg-muted p-3.5">
              <span className="tnum flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-profit text-[15px] font-bold text-on-accent">
                €
              </span>
              <span>
                <span className="tnum block text-[19px] font-extrabold text-card-foreground">
                  {estimate ? eur.format(estimate.estimatedPay) : "—"}
                </span>
                <span className="block text-[10.5px] text-muted-foreground">brut estimé</span>
              </span>
              <span className="ml-auto text-right">
                <span className="tnum block text-[12.5px] font-bold text-card-foreground">
                  ≈ {estimate ? eur.format(estimate.net) : "—"}
                </span>
                <span className="block text-[10.5px] text-muted-foreground">net estimé</span>
              </span>
            </div>

            <div className="rounded-lg bg-muted p-3.5">
              <p className="flex items-center gap-1.5 text-[12px] font-bold text-card-foreground">
                📘 Détail des majorations
              </p>
              <dl className="mt-2 space-y-1.5 text-[12px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">
                    Salaire de base ({estimate ? hoursLabel(estimate.totalHours - estimate.overtimeHours) : "—"})
                  </dt>
                  <dd className="tnum font-semibold text-card-foreground">{estimate ? eur.format(estimate.base) : "—"}</dd>
                </div>
                {estimate && estimate.overtimeHours > 0 && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-accent-text">
                      Heures suppl. ({hoursLabel(estimate.overtimeHours)}, +{Math.round(economy.overtimeMult * 100)}%)
                    </dt>
                    <dd className="tnum font-semibold text-accent-text">{eur.format(estimate.hsPay)}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Majoration dimanche</dt>
                  <dd className="tnum font-semibold text-card-foreground">+ {estimate ? eur.format(estimate.sundayBonus) : "—"}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Majoration nuit</dt>
                  <dd className="tnum font-semibold text-card-foreground">+ {estimate ? eur.format(estimate.nightBonus) : "—"}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Majoration férié</dt>
                  <dd className="tnum font-semibold text-card-foreground">+ {estimate ? eur.format(estimate.holidayBonus) : "—"}</dd>
                </div>
              </dl>
            </div>

            {detected.map((d) => (
              <Alert key={d} type="success" showIcon icon={<InfoCircleOutlined />} title={d} className="text-[11px]" />
            ))}

            <div className="flex items-center gap-2.5 rounded-lg bg-[#722ed1]/10 p-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-premium text-[13px] text-white">
                📅
              </span>
              <p className="text-[11.5px] leading-snug text-card-foreground">
                Vous pouvez encore ajouter cette vacation à votre calendrier.
              </p>
            </div>
          </div>
        </Card>
      </aside>
    </div>
  );
}
