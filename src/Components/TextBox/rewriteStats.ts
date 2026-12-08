import { DRAFT_STEPS, REPLACEMENT_PARTS } from "./TypingContent";
import { getFinalDraftText } from "./draftAnimation";

export type RewriteStats = {
  rewrittenSections: number;
  totalSections: number;
  sourceWords: number;
  outputWords: number;
  wordsRemoved: number;
  wordsAdded: number;
  netWordChange: number;
  wordReduction: number;
};

// Keep apostrophes within words and commas or decimal points within numbers.
const wordPattern = /\p{N}+(?:[.,]\p{N}+)*|[\p{L}\p{M}]+(?:'[\p{L}\p{M}]+)*/gu;

function wordsIn(text: string) {
  return text.toLowerCase().replaceAll("’", "'").match(wordPattern) ?? [];
}

const sections = REPLACEMENT_PARTS.map(({ id, text }, index) => ({
  id,
  source: wordsIn(getFinalDraftText(DRAFT_STEPS[index])),
  replacement: wordsIn(text),
}));

// Words in the longest common subsequence stay in the same order in both drafts.
function countRetainedWords(source: string[], replacement: string[]) {
  const retained = Array.from(
    { length: source.length + 1 },
    () => new Uint16Array(replacement.length + 1),
  );

  for (let row = 1; row <= source.length; row += 1) {
    for (let column = 1; column <= replacement.length; column += 1) {
      retained[row][column] = source[row - 1] === replacement[column - 1]
        ? retained[row - 1][column - 1] + 1
        : Math.max(retained[row - 1][column], retained[row][column - 1]);
    }
  }

  return retained[source.length][replacement.length];
}

export function getRewriteStats(acceptedPartIds: readonly number[]): RewriteStats {
  let sourceWords = 0;
  let wordsRemoved = 0;
  let wordsAdded = 0;
  let rewrittenSections = 0;

  for (const { id, source, replacement } of sections) {
    sourceWords += source.length;
    if (!acceptedPartIds.includes(id)) continue;

    const retainedWords = countRetainedWords(source, replacement);
    wordsRemoved += source.length - retainedWords;
    wordsAdded += replacement.length - retainedWords;
    rewrittenSections += 1;
  }

  const netWordChange = wordsAdded - wordsRemoved;

  return {
    rewrittenSections,
    totalSections: sections.length,
    sourceWords,
    outputWords: sourceWords + netWordChange,
    wordsRemoved,
    wordsAdded,
    netWordChange,
    wordReduction: sourceWords ? ((wordsRemoved - wordsAdded) / sourceWords) * 100 : 0,
  };
}
