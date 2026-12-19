"use client";

import { useState } from "react";
import { Segmented } from "antd";
import { CalendarOutlined } from "@ant-design/icons";

type Tab = "mois" | "semaine" | "jour";

const WD = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function MiniMonthCal({
  year,
  month,
  monthLabel,
  daysWith,
}: {
  year: number;
  month: number;
  monthLabel: string;
  daysWith: number[];
}) {
  const [tab, setTab] = useState<Tab>("mois");
  const today = new Date();
  const inMonth = today.getFullYear() === year && today.getMonth() + 1 === month;
  const [sel, setSel] = useState<number>(inMonth ? today.getDate() : (daysWith[0] ?? 1));

  const marked = new Set(daysWith);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const cells: (number | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const monday = (() => {
    const d = new Date(Date.UTC(year, month - 1, Math.min(sel, daysInMonth)));
    const dow = (d.getUTCDay() + 6) % 7;
    d.setUTCDate(d.getUTCDate() - dow);
    return d;
  })();
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setUTCDate(d.getUTCDate() + i);
    return { day: d.getUTCDate(), inMonth: d.getUTCMonth() + 1 === month };
  });

  const dayCls = (day: number | null, inM = true) => {
    if (day === null) return "text-transparent";
    const isMarked = inM && marked.has(day);
    const isSel = inM && day === sel;
    if (isMarked) return "bg-accent font-bold text-on-accent";
    if (isSel) return "ring-1 ring-accent font-bold text-accent-text";
    return inM ? "text-card-foreground hover:bg-muted" : "text-muted-foreground/50";
  };

  return (
    <div className="mt-3 rounded-lg border border-border bg-muted/40 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-card-foreground">
          <CalendarOutlined className="text-accent-text" /> Calendrier
        </span>
        <Segmented
          size="small"
          value={tab}
          onChange={(v) => setTab(v as Tab)}
          options={[
            { value: "mois", label: "Mois" },
            { value: "semaine", label: "Semaine" },
            { value: "jour", label: "Jour" },
          ]}
        />
      </div>

      <p className="tnum mt-2 flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
        <span>â€¹</span> {monthLabel} <span>â€º</span>
      </p>

      {tab === "mois" && (
        <div className="mt-1.5 grid grid-cols-7 gap-0.5 text-center">
          {WD.map((d) => (
            <span key={d} className="py-0.5 text-[8.5px] text-muted-foreground">
              {d}
            </span>
          ))}
          {cells.map((c, i) => (
            <button
              key={i}
              type="button"
              disabled={c === null}
              onClick={() => c !== null && setSel(c)}
              className={`tnum rounded-md py-1 text-[10px] transition ${dayCls(c)}`}
            >
              {c ?? "Â·"}
            </button>
          ))}
        </div>
      )}

      {tab === "semaine" && (
        <div className="mt-1.5 grid grid-cols-7 gap-0.5 text-center">
          {week.map((c, i) => (
            <button
              key={i}
              type="button"
              onClick={() => c.inMonth && setSel(c.day)}
              className={`flex flex-col items-center rounded-md py-1 transition ${dayCls(c.day, c.inMonth)}`}
            >
              <span className="text-[8px] text-muted-foreground">{WD[i]}</span>
              <span className="tnum text-[10px]">{c.day}</span>
            </button>
          ))}
        </div>
      )}

      {tab === "jour" && (
        <div className="mt-1.5 flex items-center justify-between rounded-lg bg-card px-3 py-2.5">
          <button
            type="button"
            onClick={() => setSel((s) => Math.max(1, s - 1))}
            className="text-muted-foreground hover:text-accent-text"
          >
            â€¹
          </button>
          <span className="text-center">
            <span className="tnum block text-[20px] font-extrabold leading-none text-card-foreground">
              {pad(Math.min(sel, daysInMonth))}
            </span>
            <span className="mt-0.5 block text-[10px] text-muted-foreground">
              {marked.has(sel) ? "1+ vacation ce jour" : "Aucune vacation"}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setSel((s) => Math.min(daysInMonth, s + 1))}
            className="text-muted-foreground hover:text-accent-text"
          >
            â€º
          </button>
        </div>
      )}
    </div>
  );
}
