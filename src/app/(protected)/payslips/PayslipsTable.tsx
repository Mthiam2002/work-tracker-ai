"use client";

import Link from "next/link";
import { Card, Empty, Table } from "antd";
import type { TableColumnsType } from "antd";
import { DeletePayslipButton } from "@/components/DeletePayslipButton";

const monthNames = ["", "Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

export type Payslip = {
  id: string;
  fileName: string;
  month: number | null;
  year: number;
  uploadedAt: Date;
};

/**
 * Tableau des bulletins de paie — composant CLIENT (les colonnes
 * Ant contiennent des fonctions `render`, impossibles à sérialiser
 * depuis un Server Component).
 */
export function PayslipsTable({ payslips, selectedYear }: { payslips: Payslip[]; selectedYear?: number }) {
  const columns: TableColumnsType<Payslip> = [
    {
      title: "Fichier",
      key: "fileName",
      render: (_, record) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent-text">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5">
              <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" strokeLinejoin="round" />
              <path d="M14 3v5h5" strokeLinecap="round" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="tnum truncate text-sm font-semibold text-card-foreground">{record.fileName}</p>
          </div>
        </div>
      ),
    },
    {
      title: "Période",
      key: "periode",
      render: (_, record) => (
        <span className="tnum text-sm text-muted-foreground">
          {record.month ? `${monthNames[record.month]} ` : ""}{record.year}
        </span>
      ),
    },
    {
      title: "Téléversé le",
      key: "uploadedAt",
      render: (_, record) => (
        <span className="tnum text-sm text-muted-foreground">
          {new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" }).format(record.uploadedAt)}
        </span>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      align: "right",
      render: (_, record) => (
        <span className="flex items-center gap-2">
          <Link
            href={`/api/payslips/${record.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="tnum px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-card-foreground transition hover:bg-muted hover:text-accent-text"
          >
            Voir
          </Link>
          <DeletePayslipButton id={record.id} />
        </span>
      ),
    },
  ];

  if (payslips.length === 0) {
    return (
      <Card>
        <Empty
          description={
            <div className="flex flex-col items-center gap-2">
              <p className="text-sm font-medium text-card-foreground">
                Aucun bulletin {selectedYear ? `pour ${selectedYear}` : "pour le moment"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Téléverse ton premier PDF pour le retrouver ici.
              </p>
            </div>
          }
        >
          <Link
            href="/payslips/upload"
            className="mt-4 inline-flex rounded-lg bg-accent px-6 py-3 text-sm font-medium text-on-accent transition hover:brightness-110"
          >
            Téléverser un bulletin
          </Link>
        </Empty>
      </Card>
    );
  }

  return (
    <Card>
      <Table<Payslip>
        rowKey="id"
        size="small"
        columns={columns}
        dataSource={payslips}
        locale={{ emptyText: <Empty description="Aucun résultat." /> }}
        pagination={payslips.length > 10 ? { pageSize: 10, showTotal: (t: number) => `${t} bulletins` } : false}
        scroll={{ x: 720 }}
      />
    </Card>
  );
}
