export function Progress({ value }: { value: number }) {
  return (
    <div className="h-3 w-full rounded-full bg-slate-800">
      <div
        className="h-3 rounded-full bg-gradient-to-r from-emerald-400 via-yellow-400 to-red-500 transition-all duration-500"
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}
