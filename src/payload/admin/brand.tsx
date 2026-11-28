/*
 * Admin brand graphics (admin.components.graphics): the cut-through wordmark on the
 * login screen and a compact mark in the nav. Styled by .pf-mark in custom.scss.
 */

function CutWordmark({ text, className }: { text: string; className?: string }) {
  return (
    <span className={`pf-mark ${className ?? ""}`} aria-label={text}>
      <span className="pf-mark__top" aria-hidden="true">
        {text}
      </span>
      <span className="pf-mark__bottom" aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

export function AdminLogo() {
  return (
    <div className="pf-logo">
      <CutWordmark text="Oluwafemi. O" />
      <span className="pf-logo__sub">Portfolio CMS</span>
    </div>
  );
}

export function AdminIcon() {
  return <CutWordmark text="O." className="pf-mark--icon" />;
}
