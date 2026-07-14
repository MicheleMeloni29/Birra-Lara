type ScrollHeroMetaProps = {
  alignment?: "start" | "center" | "end";
  lines: string[];
};

export default function ScrollHeroMeta({
  alignment = "start",
  lines,
}: ScrollHeroMetaProps) {
  if (lines.length === 0) {
    return null;
  }

  return (
    <div
      className={`flex flex-col gap-2.5 sm:gap-3 ${
        alignment === "center"
          ? "items-center"
          : alignment === "end"
            ? "items-end"
            : "items-start"
      }`}
    >
      {lines.map((line) => (
        <div
          key={line}
          className={`flex items-center gap-2.5 sm:gap-3 ${
            alignment === "center"
              ? "justify-center"
              : alignment === "end"
                ? "justify-end"
                : ""
          }`}
        >
          <span
            aria-hidden="true"
            className="block h-px w-8 bg-secondary/70 sm:w-10"
          />
          <span className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-neutral/78 sm:text-[0.68rem]">
            {line}
          </span>
        </div>
      ))}
    </div>
  );
}
