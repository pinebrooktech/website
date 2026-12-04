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
