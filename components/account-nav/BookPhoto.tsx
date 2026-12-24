// Р2б: фото рассказчика кружком, нет фото — первая буква имени (как на странице книги). Рядом всегда стоит имя, поэтому
// для чтения с экрана картинка пустая.
export function BookPhoto({ name, url, className = "size-12 text-2xl" }: { name: string; url: string | null; className?: string }) {
  const box = `flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-linen font-display font-bold text-seal ${className}`;
  return (
    <span aria-hidden className={box} data-testid="book-photo" data-photo={url ? "yes" : "no"}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка Storage на час
        <img src={url} alt="" className="size-full object-cover" />
      ) : (
        name.trim().slice(0, 1).toUpperCase()
      )}
    </span>
  );
}
