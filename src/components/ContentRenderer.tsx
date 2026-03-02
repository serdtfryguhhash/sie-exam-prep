import React from "react";
import { Info, Lightbulb } from "lucide-react";

interface ContentRendererProps {
  content: string;
}

interface ParsedBlock {
  type:
    | "heading"
    | "subheading"
    | "definition-block"
    | "bullet-list"
    | "numbered-list"
    | "key-takeaway"
    | "paragraph"
    | "example";
  content: string;
  items?: string[];
  definitions?: { term: string; definition: string }[];
}

function parseContent(raw: string): ParsedBlock[] {
  const blocks: ParsedBlock[] = [];
  const lines = raw.split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    // Skip empty lines
    if (!line) {
      i++;
      continue;
    }

    // Detect "Definitions" section header
    if (/^Definitions?$/i.test(line)) {
      const defs: { term: string; definition: string }[] = [];
      i++;
      // Parse term-definition pairs
      while (i < lines.length) {
        const termLine = lines[i]?.trim();
        if (!termLine || /^(?:How|What|Why|When|The |Most |For |In |If |As |A |This |That |These |It |An |After |Before |During |While |Since |Although |However |Additionally |Furthermore |Moreover )/.test(termLine)) break;
        if (/^Definitions?$/i.test(termLine)) {
          i++;
          continue;
        }
        // Check if next line looks like a definition
        const defLine = lines[i + 1]?.trim();
        if (defLine && !defLine.startsWith("Example") && defLine.length > 10 && termLine.length < 80) {
          defs.push({ term: termLine, definition: defLine });
          i += 2;
          // Skip example lines
          while (i < lines.length && lines[i]?.trim().startsWith("Example")) {
            i++;
          }
        } else {
          break;
        }
      }
      if (defs.length > 0) {
        blocks.push({ type: "definition-block", content: "", definitions: defs });
      }
      continue;
    }

    // Detect headings (short lines that look like headers)
    if (
      line.length < 80 &&
      !line.endsWith(".") &&
      !line.endsWith(",") &&
      !line.endsWith(":") &&
      /^[A-Z]/.test(line) &&
      i > 0 &&
      !lines[i - 1]?.trim()
    ) {
      const nextLine = lines[i + 1]?.trim();
      // If next line is also content (not empty), this is likely a heading
      if (nextLine && nextLine.length > 0) {
        // Check if it looks like a section header
        const isHeader =
          line.length < 60 &&
          !/^(For example|In this|This is|That is|It is|There are|There is|They are|These are|You )/.test(line) &&
          !line.includes(" is ") &&
          !line.includes(" are ") &&
          !line.includes(" was ") &&
          !line.includes(" were ") &&
          !line.includes(" have ") &&
          !line.includes(" has ");

        if (isHeader) {
          blocks.push({ type: "heading", content: line });
          i++;
          continue;
        }
      }
    }

    // Detect bullet points (lines starting with specific characters)
    if (/^[•\-*]\s/.test(line) || /^\(\d+\)\s/.test(line)) {
      const items: string[] = [line.replace(/^[•\-*]\s/, "").replace(/^\(\d+\)\s/, "")];
      i++;
      while (i < lines.length) {
        const nextLine = lines[i]?.trim();
        if (nextLine && (/^[•\-*]\s/.test(nextLine) || /^\(\d+\)\s/.test(nextLine))) {
          items.push(nextLine.replace(/^[•\-*]\s/, "").replace(/^\(\d+\)\s/, ""));
          i++;
        } else {
          break;
        }
      }
      blocks.push({ type: "bullet-list", content: "", items });
      continue;
    }

    // Detect numbered lists
    if (/^\d+[.)]\s/.test(line)) {
      const items: string[] = [line.replace(/^\d+[.)]\s/, "")];
      i++;
      while (i < lines.length) {
        const nextLine = lines[i]?.trim();
        if (nextLine && /^\d+[.)]\s/.test(nextLine)) {
          items.push(nextLine.replace(/^\d+[.)]\s/, ""));
          i++;
        } else {
          break;
        }
      }
      blocks.push({ type: "numbered-list", content: "", items });
      continue;
    }

    // Detect "Example:" blocks
    if (/^Example:?\s/i.test(line)) {
      blocks.push({ type: "example", content: line.replace(/^Example:?\s*/i, "") });
      i++;
      continue;
    }

    // Regular paragraph - collect consecutive non-empty lines
    let paragraph = line;
    i++;
    while (i < lines.length) {
      const nextLine = lines[i]?.trim();
      if (
        !nextLine ||
        /^[•\-*]\s/.test(nextLine) ||
        /^\d+[.)]\s/.test(nextLine) ||
        /^Definitions?$/i.test(nextLine) ||
        /^Example:?\s/i.test(nextLine)
      ) {
        break;
      }
      // If next line is very short and looks like a header, break
      if (nextLine.length < 60 && !nextLine.endsWith(".") && !nextLine.endsWith(",") && /^[A-Z]/.test(nextLine)) {
        break;
      }
      paragraph += " " + nextLine;
      i++;
    }
    blocks.push({ type: "paragraph", content: paragraph });
  }

  return blocks;
}

function highlightText(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  // Bold text between asterisks or text that looks like key terms
  // Also highlight text in parentheses that look like definitions
  const source = text;
  let key = 0;

  // Simple pattern: highlight quoted terms and parenthetical explanations
  const regex = /("([^"]+)")|(\(([^)]+)\))/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(source)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={key++}>{source.slice(lastIndex, match.index)}</span>
      );
    }
    if (match[1]) {
      // Quoted text
      parts.push(
        <span key={key++} className="font-semibold text-blue-400">
          &ldquo;{match[2]}&rdquo;
        </span>
      );
    } else if (match[3]) {
      // Parenthetical
      parts.push(
        <span key={key++} className="text-muted-foreground">
          ({match[4]})
        </span>
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < source.length) {
    parts.push(<span key={key++}>{source.slice(lastIndex)}</span>);
  }

  return parts.length > 0 ? parts : [<span key={0}>{text}</span>];
}

export function ContentRenderer({ content }: ContentRendererProps) {
  const blocks = parseContent(content);

  // Determine if we should show a key takeaway at the end
  const hasSubstantialContent = blocks.length > 5;

  return (
    <div className="lesson-content space-y-5 text-[15px] leading-relaxed text-foreground/90">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "heading":
            return (
              <h2
                key={idx}
                className="text-xl font-bold text-foreground mt-8 mb-3 pb-2 border-b border-border/30"
              >
                {block.content}
              </h2>
            );

          case "subheading":
            return (
              <h3 key={idx} className="text-lg font-semibold text-foreground mt-6 mb-2">
                {block.content}
              </h3>
            );

          case "definition-block":
            return (
              <div
                key={idx}
                className="my-6 rounded-xl border border-blue-500/20 bg-blue-500/5 overflow-hidden"
              >
                <div className="flex items-center gap-2 px-5 py-3 bg-blue-500/10 border-b border-blue-500/20">
                  <Info className="w-4 h-4 text-blue-400" />
                  <span className="text-sm font-semibold text-blue-400 uppercase tracking-wider">
                    Definitions
                  </span>
                </div>
                <div className="p-5 space-y-4">
                  {block.definitions?.map((def, di) => (
                    <div key={di}>
                      <dt className="font-bold text-blue-300 text-base">
                        {def.term}
                      </dt>
                      <dd className="text-foreground/80 mt-1 pl-4 border-l-2 border-blue-500/30">
                        {highlightText(def.definition)}
                      </dd>
                    </div>
                  ))}
                </div>
              </div>
            );

          case "bullet-list":
            return (
              <ul key={idx} className="space-y-2 my-4">
                {block.items?.map((item, li) => (
                  <li key={li} className="flex items-start gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2.5 shrink-0" />
                    <span className="text-foreground/85">{highlightText(item)}</span>
                  </li>
                ))}
              </ul>
            );

          case "numbered-list":
            return (
              <ol key={idx} className="space-y-2 my-4">
                {block.items?.map((item, li) => (
                  <li key={li} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-blue-500/15 text-blue-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {li + 1}
                    </span>
                    <span className="text-foreground/85">{highlightText(item)}</span>
                  </li>
                ))}
              </ol>
            );

          case "example":
            return (
              <div
                key={idx}
                className="my-4 px-4 py-3 rounded-lg bg-secondary/50 border-l-4 border-amber-500/50 text-sm"
              >
                <span className="font-semibold text-amber-400 mr-2">Example:</span>
                <span className="text-foreground/80">{highlightText(block.content)}</span>
              </div>
            );

          case "paragraph":
          default:
            return (
              <p key={idx} className="text-foreground/85 leading-7">
                {highlightText(block.content)}
              </p>
            );
        }
      })}

      {/* Key Takeaway box at the end of substantial content */}
      {hasSubstantialContent && (
        <div className="mt-8 rounded-xl border border-emerald-500/20 bg-emerald-500/5 overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-3 bg-emerald-500/10 border-b border-emerald-500/20">
            <Lightbulb className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-semibold text-emerald-400 uppercase tracking-wider">
              Key Takeaway
            </span>
          </div>
          <div className="p-5">
            <p className="text-foreground/80 text-sm leading-relaxed">
              {generateKeyTakeaway(blocks)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function generateKeyTakeaway(blocks: ParsedBlock[]): string {
  // Extract the first substantive paragraph as summary
  const firstParagraph = blocks.find(
    (b) => b.type === "paragraph" && b.content.length > 50
  );
  if (firstParagraph) {
    const sentences = firstParagraph.content.split(/[.!]\s+/);
    const summary = sentences.slice(0, 2).join(". ");
    return summary.endsWith(".") ? summary : summary + ".";
  }
  return "Review the concepts above to strengthen your understanding of this topic.";
}
