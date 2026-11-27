"use client";

import { useTransition } from "react";
import { Button, Popconfirm } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import { deleteWorkShift } from "@/app/(protected)/shifts/shifts-actions";

export function DeleteShiftButton({ id, onDeleted }: { id: string; onDeleted?: (id: string) => void }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Popconfirm
      title="Supprimer cette vacation ?"
      description="Cette action est définitive."
      okText="Supprimer"
      cancelText="Annuler"
      okButtonProps={{ danger: true, loading: isPending }}
      onConfirm={() =>
        startTransition(async () => {
          await deleteWorkShift(id);
          onDeleted?.(id);
        })
      }
    >
      <Button
        type="text"
        size="small"
        danger
        aria-label="Supprimer"
        title="Supprimer"
        icon={<DeleteOutlined />}
      />
    </Popconfirm>
  );
}
