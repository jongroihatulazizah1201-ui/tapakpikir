export default function FaseAktivitasLoading() {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Memuat aktivitas fase">
      <div className="h-20 rounded-2xl bg-[#fdfbee] border border-border p-4 space-y-2">
        <div className="h-3.5 w-1/4 rounded bg-muted" />
        <div className="h-5 w-2/3 rounded bg-muted" />
      </div>
      <div className="rounded-2xl bg-[#fdfbee] border border-border p-4 space-y-3">
        <div className="h-4 w-1/3 rounded bg-muted" />
        <div className="h-24 w-full rounded-xl bg-muted/70" />
        <div className="h-12 w-full rounded-xl bg-muted/80" />
        <div className="h-12 w-full rounded-xl bg-muted/80" />
      </div>
    </div>
  );
}
