"use client";

import { Popconfirm, Button } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import { deletePayslip } from "@/app/(protected)/payslips/payslips-actions";

export function DeletePayslipButton({ id }: { id: string }) {
  return (
    <Popconfirm
      title="Supprimer ce bulletin ?"
      description="Cette action est définitive."
      okText="Supprimer"
      cancelText="Annuler"
      okButtonProps={{ danger: true }}
      onConfirm={() => deletePayslip(id)}
    >
      <Button type="text" size="small" danger icon={<DeleteOutlined />} />
    </Popconfirm>
  );
}
