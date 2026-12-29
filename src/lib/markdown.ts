export type Block =
  | { type: "heading"; level: number; text: string }
  | { type: "list"; items: string[] }
  | { type: "paragraph"; text: string };

/** Splits the Markdown subset used in blogPosts.ts: headings, "- " lists and paragraphs. */
export const parseBlocks = (markdown: string): Block[] => {
  const blocks: Block[] = [];
  let open: Block | null = null;

  for (const line of markdown.split("\n").map((l) => l.trim())) {
    const heading = line.match(/^(#{1,3}) (.+)$/);
    if (!line) {
      open = null;
    } else if (heading) {
      open = null;
      blocks.push({ type: "heading", level: heading[1].length, text: heading[2] });
    } else if (line.startsWith("- ")) {
      if (open?.type === "list") {
        open.items.push(line.slice(2));
      } else {
        open = { type: "list", items: [line.slice(2)] };
        blocks.push(open);
      }
    } else if (open?.type === "paragraph") {
      open.text += ` ${line}`;
    } else {
      open = { type: "paragraph", text: line };
      blocks.push(open);
    }
  }
  return blocks;
};

/** Splits text on [label](https://...) links. */
export const parseLinks = (text: string): { text: string; href?: string }[] =>
  text.split(/(\[[^\]]+\]\(https?:\/\/[^)\s]+\))/).filter(Boolean).map((part) => {
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    return link ? { text: link[1], href: link[2] } : { text: part };
  });
