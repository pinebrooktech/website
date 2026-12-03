"use client";

import { Button } from "@/components/app/Button";

export function ConfirmButton({ message, children }: { message: string; children: React.ReactNode }) {
  return (
    <Button
      type="submit"
      variant="ghost"
      style={{ padding: "0 8px", color: "var(--danger)" }}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </Button>
  );
}
