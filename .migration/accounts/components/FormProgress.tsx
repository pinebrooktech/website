"use client";

import { useEffect, useState } from "react";

/**
 * A sticky bar for a long form: how many of its questions are answered. It counts the required radio groups
 * in the form it sits in, so a question that leaves the form (children's data, when the person serves none) leaves the count.
 */
export function FormProgress() {
  const [counts, setCounts] = useState({ done: 0, total: 0 });
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    const form = anchor?.closest("form");
    if (!form) return;
    const count = () => {
      const groups = new Map<string, boolean>();
      form.querySelectorAll<HTMLInputElement>("input[type=radio][required]").forEach((input) => {
        if (input.closest("fieldset[hidden], .dp-kids[hidden]") || input.offsetParent === null) return;
        groups.set(input.name, (groups.get(input.name) ?? false) || input.checked);
      });
      setCounts({ done: [...groups.values()].filter(Boolean).length, total: groups.size });
    };
    count();
    form.addEventListener("change", count);
    return () => form.removeEventListener("change", count);
  }, [anchor]);

  const percent = counts.total ? Math.round((counts.done / counts.total) * 100) : 0;
  return (
    <div className="form-progress" ref={setAnchor}>
      <div className="form-progress__track" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <span style={{ width: `${percent}%` }} />
      </div>
      <span className="form-progress__text" aria-hidden="true">
        {counts.done} of {counts.total}
      </span>
    </div>
  );
}
