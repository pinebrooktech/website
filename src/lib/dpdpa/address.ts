/** A website address typed into a form, made whole: https:// added, and refused unless it names a host with a dot. */
export function addressOf(form: FormData) {
  let url = String(form.get("url") ?? "").trim().slice(0, 2048);
  if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
  try {
    const parsed = new URL(url);
    return parsed.hostname.includes(".") ? parsed.toString() : null;
  } catch {
    return null;
  }
}
