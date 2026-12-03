"use client";

import { useEffect, useState } from "react";

/**
 * How many of a long form's questions are answered, for the page header where it stays in view. It counts the required
 * radio groups in the form with this id, so a question that leaves the form (children's data, when the person serves none) leaves the count.
 */
export function FormProgress({ form: formId }: { form: string }) {
  const [counts, setCounts] = useState({ done: 0, total: 0 });

  useEffect(() => {
    const form = document.getElementById(formId);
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
  }, [formId]);

  const percent = counts.total ? Math.round((counts.done / counts.total) * 100) : 0;
  return (
    <div className="form-progress">
      <div className="form-progress__track" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <span style={{ width: `${percent}%` }} />
      </div>
      <span className="form-progress__text" aria-hidden="true">
        {counts.done} of {counts.total}
      </span>
    </div>
  );
}
