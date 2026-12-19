"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Checkbox, Tag } from "antd";
import { CopyOutlined } from "@ant-design/icons";
import { createWorkShift } from "@/app/(protected)/shifts/shifts-actions";

export type LastShiftInfo = {
  start: string;
  end: string;
  endsNextDay: boolean;
  breakMinutes: number;
  overtimeHours: number;
} | null;

function nextDays(n: number) {
  const out: { iso: string; label: string }[] = [];
  const now = new Date();
  for (let i = 1; i <= n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const p = (x: number) => String(x).padStart(2, "0");
    const iso = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    const label = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short" })
      .format(d)
      .replace(/\./g, "");
    out.push({ iso, label: label.charAt(0).toUpperCase() + label.slice(1) });
  }
  return out;
}

export function CopyShiftCard({ last }: { last: LastShiftInfo }) {
  const days = nextDays(4);
  const [checked, setChecked] = useState<boolean[]>([true, true, false, false]);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  const count = checked.filter(Boolean).length;

  function handleCreate() {
    if (!last) return;
    setMessage(null);
    startTransition(async () => {
      try {
        const targets = days.filter((_, i) => checked[i]);
        for (const t of targets) {
          await createWorkShift({
            date: t.iso,
            startTime: last.start,
            endTime: last.end,
            endsNextDay: last.endsNextDay,
            breakMinutes: last.breakMinutes,
            overtimeHours: last.overtimeHours,
          });
        }
        setMessage(`${targets.length} vacation${targets.length > 1 ? "s" : ""} créée${targets.length > 1 ? "s" : ""}.`);
        router.refresh();
      } catch (e) {
        setMessage(e instanceof Error ? e.message : "Échec de la création.");
      }
    });
  }

  return (
    <Card
      id="copier-vacation"
      className="motion-safe:animate-[card-in_500ms_ease-out_both]"
      title={
        <span className="flex items-center gap-2 text-[13px]">
          <CopyOutlined className="text-accent-text" /> Copier une vacation
        </span>
      }
    >
      <p className="text-[11px] text-muted-foreground">
        {last
          ? `Répète ${last.start} → ${last.end}${last.endsNextDay ? " (+1j)" : ""} sur les jours cochés.`
          : "Gagnez du temps sur les mêmes horaires."}
      </p>
      {last ? (
        <>
          <p className="mt-3 text-[11px] font-semibold text-muted-foreground">Répéter sur :</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {days.map((d, i) => (
              <Checkbox
                key={d.iso}
                checked={checked[i]}
                onChange={() => setChecked((c) => c.map((v, j) => (j === i ? !v : v)))}
              >
                <span className="text-[10.5px] font-medium text-card-foreground">{d.label}</span>
              </Checkbox>
            ))}
          </div>
          <Button
            type="primary"
            onClick={handleCreate}
            loading={isPending}
            disabled={count === 0}
            block
            className="mt-3"
          >
            {isPending ? "Création…" : `Créer ${count} vacation${count > 1 ? "s" : ""}`}
          </Button>
          {message && (
            <p className="mt-2 text-center text-[11.5px]">
              <Tag color="green" className="m-0">{message}</Tag>
            </p>
          )}
        </>
      ) : (
        <p className="mt-2 text-[11.5px] text-muted-foreground">Pointez une première vacation pour pouvoir la copier.</p>
      )}
    </Card>
  );
}
