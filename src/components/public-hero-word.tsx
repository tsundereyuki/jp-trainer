/** The landing visual: a real kanji from the catalog on a sheet of genkō yōshi, the squared writing paper. */
export function HeroWord({
  word,
  reading,
  meaning,
  level,
}: {
  word: string;
  reading: string;
  meaning: string;
  level: string;
}) {
  return (
    <div
      aria-label="ตัวอย่างคันจิจากคลังบทเรียน"
      className="surface mx-auto flex w-full max-w-sm flex-col items-center gap-1 p-5 text-center"
      role="figure"
    >
      <span className="type-caption self-start text-muted-foreground">
        จากคลังบทเรียน · {level}
      </span>
      <span
        className="my-3 grid aspect-square w-3/5 place-items-center rounded-md border border-input bg-[linear-gradient(var(--border),var(--border)),linear-gradient(var(--border),var(--border))] bg-[length:1px_100%,100%_1px] bg-center bg-no-repeat font-jp font-semibold text-9xl leading-none"
        lang="ja"
      >
        {word}
      </span>
      <span className="font-jp text-primary" lang="ja">
        {reading}
      </span>
      <strong className="type-section">{meaning}</strong>
      <span className="mt-3 w-full border-t pt-3 font-jp" lang="ja">
        日本語を学びます。
      </span>
      <span className="text-muted-foreground">เรียนภาษาญี่ปุ่น</span>
    </div>
  );
}
