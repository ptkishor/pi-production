"use client";

import { useTransition } from "react";

export default function DeleteButton({
  action,
  label = "Delete",
}: {
  action: () => Promise<void>;
  label?: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (confirm("Delete this item?")) {
          startTransition(async () => {
            await action();
          });
        }
      }}
      className="text-xs font-bold text-burgundy disabled:opacity-50"
    >
      {pending ? "…" : label}
    </button>
  );
}
