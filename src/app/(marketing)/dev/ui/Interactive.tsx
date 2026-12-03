"use client";

import { useState } from "react";
import { Button, Dialog, Input, Segmented, Toast } from "@/components/ui";

/** The stateful primitives, for the gallery: Dialog, Toast and a controlled Segmented. */
export function Interactive({ scope }: { scope: string }) {
  const [dialog, setDialog] = useState(false);
  const [toast, setToast] = useState(false);
  const [view, setView] = useState("month");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
      <Button variant="secondary" onClick={() => setDialog(true)}>Open Dialog</Button>
      <Button variant="secondary" onClick={() => setToast(true)}>Show Toast</Button>
      <Segmented name={`${scope}-view`} label="Range" value={view} onChange={setView} options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "year", label: "Year" }]} />
      <Dialog
        open={dialog}
        onClose={() => setDialog(false)}
        title="Send Inquiry"
        description="Dialogs are light glass on every page, even when opened from a dark band."
        actions={<><Button variant="ghost" onClick={() => setDialog(false)}>Cancel</Button><Button onClick={() => setDialog(false)}>Send Inquiry</Button></>}
      >
        <Input label="Work email" type="email" placeholder="you@company.com" />
      </Dialog>
      <Toast open={toast} onClose={() => setToast(false)} tone="ok" action={{ label: "Undo", onClick: () => setToast(false) }}>Inquiry sent. We reply within one working day.</Toast>
    </div>
  );
}
