type NavbarProps = {
  brand: string;
  eyebrow?: string;
  actions?: React.ReactNode;
};

export function Navbar({ brand, eyebrow, actions }: NavbarProps) {
  return (
    <nav className="glass-panel flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            {eyebrow}
          </p>
        ) : null}
        <p className="text-lg font-semibold text-slate-950">{brand}</p>
      </div>
      {actions}
    </nav>
  );
}

