"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Table, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { getShiftsPage, type ShiftItem, type ShiftsPage } from "@/app/(protected)/dashboard/dashboard-queries";
import { DeleteShiftButton } from "@/components/DeleteShiftButton";
import { brutToNet } from "@/lib/salary";

const eur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

function hoursLabel(h: number) {
  const totalMin = Math.round(h * 60);
  const hh = Math.floor(totalMin / 60);
  const mm = totalMin % 60;
  if (hh === 0) return `${mm} min`;
  if (mm === 0) return `${hh}h`;
  return `${hh}h${String(mm).padStart(2, "0")}`;
}

function fmtDate(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(iso));
}

function fmtTime(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(iso));
}

/**
 * Tableau des vacations (Ant Design Table) : recherche live,
 * pagination serveur, clic sur une ligne = édition.
 */
export function ShiftsExplorer({ initial, netRatio, pageSize = 5 }: { initial: ShiftsPage; netRatio: number; pageSize?: number }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [data, setData] = useState<ShiftsPage>(initial);
  const [isPending, startTransition] = useTransition();

  function fetchPage(nextQ: string, nextPage: number) {
    startTransition(async () => {
      setData(await getShiftsPage({ q: nextQ, page: nextPage, pageSize }));
    });
  }

  function handleDeleted(id: string) {
    const items = data.items.filter((s) => s.id !== id);
    const total = Math.max(0, data.total - 1);
    if (items.length === 0 && data.page > 1) {
      fetchPage(q, data.page - 1);
      return;
    }
    setData({ ...data, items, total, pages: Math.max(1, Math.ceil(total / pageSize)) });
  }

  const columns: TableColumnsType<ShiftItem> = [
    {
      title: "Date",
      key: "date",
      width: 150,
      render: (_, s) => (
        <span className="flex items-center gap-2 text-[13px] font-medium text-card-foreground">
          <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
          {fmtDate(s.startDate)}
        </span>
      ),
    },
    {
      title: "Horaires",
      key: "horaires",
      render: (_, s) => (
        <span className="tnum text-[12px] text-muted-foreground">
          {fmtTime(s.startTime)} → {fmtTime(s.endTime)}
          {s.endDate.slice(0, 10) !== s.startDate.slice(0, 10) ? " (+1j)" : ""} · pause {s.breakMinutes} min
        </span>
      ),
    },
    {
      title: "Durée",
      key: "duree",
      width: 100,
      render: (_, s) => (
        <Tag color="orange" className="tnum m-0">
          {hoursLabel(s.totalHours)}
        </Tag>
      ),
    },
    {
      title: "Brut",
      key: "brut",
      width: 110,
      align: "right",
      render: (_, s) => <span className="tnum font-semibold">{eur.format(s.estimatedPay)}</span>,
    },
    {
      title: "Net estimé",
      key: "net",
      width: 110,
      align: "right",
      render: (_, s) => <span className="tnum text-muted-foreground">{eur.format(brutToNet(s.estimatedPay, netRatio))}</span>,
    },
    {
      title: "Actions",
      key: "actions",
      width: 150,
      align: "right",
      render: (_, s) => (
        <span className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <DeleteShiftButton id={s.id} onDeleted={handleDeleted} />
          <Button size="small" type="link" onClick={() => router.push(`/shifts/${s.id}/edit`)}>
            Modifier
          </Button>
        </span>
      ),
    },
  ];

  return (
    <div>
      <div className="mt-4 max-w-[420px]">
        <Input
          allowClear
          value={q}
          prefix={<SearchOutlined style={{ color: "var(--muted-foreground)" }} />}
          placeholder="Rechercher une vacation, une date..."
          aria-label="Rechercher une vacation"
          onChange={(e) => {
            setQ(e.target.value);
            fetchPage(e.target.value, 1);
          }}
        />
      </div>

      <Table<ShiftItem>
        className="mt-3"
        rowKey="id"
        size="small"
        loading={isPending}
        columns={columns}
        dataSource={data.items}
        scroll={{ x: 720 }}
        locale={{ emptyText: q ? "Aucun résultat pour cette recherche." : "Aucune vacation pour le moment." }}
        pagination={{
          current: data.page,
          pageSize,
          total: data.total,
          showSizeChanger: false,
          showTotal: (t) => `${t} vacations`,
          onChange: (page) => fetchPage(q, page),
        }}
        onRow={(s) => ({
          onClick: () => router.push(`/shifts/${s.id}/edit`),
          style: { cursor: "pointer" },
          title: "Cliquer pour modifier cette vacation",
        })}
      />
    </div>
  );
}
