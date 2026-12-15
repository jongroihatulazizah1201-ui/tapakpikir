export default function KuisLoading() {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Memuat kuis">
      <div className="h-28 rounded-2xl bg-[#fdfbee] border border-border p-4 space-y-3">
        <div className="h-4 w-1/3 rounded bg-muted" />
        <div className="h-6 w-3/4 rounded bg-muted" />
        <div className="h-3 w-1/2 rounded bg-muted/80" />
      </div>
      <div className="rounded-2xl bg-[#fdfbee] border border-border p-4 space-y-3">
        <div className="h-28 w-full rounded-xl bg-muted/70" />
        <div className="h-4 w-full rounded bg-muted" />
        <div className="h-4 w-5/6 rounded bg-muted" />
        <div className="h-12 w-full rounded-xl bg-muted/80" />
        <div className="h-12 w-full rounded-xl bg-muted/80" />
      </div>
    </div>
  );
}
