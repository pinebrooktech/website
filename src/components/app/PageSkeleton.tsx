/**
 * What a workspace screen shows the moment someone clicks to it, while its data is read. It is also what the router
 * prefetches for every link, so the click answers at once and the page fills in behind it. Each screen's loading.tsx re-exports
 * it, except Settings and the unknown-address page: a loading screen starts the response before the page has decided, so a refusal
 * could no longer answer 404 or redirect with a status, and those two must answer exactly alike.
 */
export function PageSkeleton() {
  return (
    <div className="page skeleton" role="status" aria-busy="true" aria-label="Loading">
      <div className="page-head">
        <span className="skeleton__bar skeleton__bar--title" />
        <span className="skeleton__bar skeleton__bar--button" />
      </div>
      <span className="skeleton__bar skeleton__bar--lead" />
      <div className="skeleton__cards">
        <span className="skeleton__card" />
        <span className="skeleton__card" />
        <span className="skeleton__card" />
      </div>
    </div>
  );
}
