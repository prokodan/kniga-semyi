/** Плавная прокрутка из кода; при «уменьшить движение» — сразу (единые правила движения, docs/design/v3/README.md §5). */
export function scrollMotion(): ScrollBehavior {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}
