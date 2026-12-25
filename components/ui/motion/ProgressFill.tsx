// Полоса готовности: растёт масштабом, а не шириной — экран не пересчитывает раскладку (единые правила движения, §5).
// Рамка снаружи: overflow-hidden и скругление; цвет — className.
export function ProgressFill({ value, className = "" }: { value: number; className?: string }) {
  const part = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
  return (
    <div
      className={`h-full w-full origin-left motion-safe:transition-transform motion-safe:duration-[240ms] motion-safe:ease-out ${className}`}
      style={{ transform: `scaleX(${part})` }}
    />
  );
}
