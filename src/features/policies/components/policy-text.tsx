import { parsePolicyText } from "../core/policy-text";

/** Texto de una política con subtítulos («## »), listas («- ») y párrafos. */
export function PolicyText({ text }: { text: string }) {
  return (
    <div className="space-y-4 leading-relaxed text-muted-foreground">
      {parsePolicyText(text).map((block, index) => {
        if (block.type === "heading")
          return (
            <h2 key={index} className="pt-4 font-heading text-xl font-light tracking-wide text-foreground">
              {block.text}
            </h2>
          );
        if (block.type === "list")
          return (
            <ul key={index} className="list-disc space-y-1 pl-5">
              {block.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          );
        return (
          <p key={index} className="whitespace-pre-line">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
