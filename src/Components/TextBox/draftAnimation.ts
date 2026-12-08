import type { SourceStep } from "./TypingContent";

type AnimationBlock = {
  delayAfter: number;
  delayBefore: number;
  deletionSpeed: number;
  fromText: string;
  id: number;
  speed: number;
  toText: string;
};

export const buildAnimationBlocks = (steps: SourceStep[]): AnimationBlock[] => {
  let buffer = "";
  let delayBefore = 0;
  const blocks: AnimationBlock[] = [];

  const addBlock = ({
    deletionSpeed,
    speed,
    toText,
  }: {
    deletionSpeed: number;
    speed: number;
    toText: string;
  }) => {
    blocks.push({
      delayAfter: 0,
      delayBefore,
      deletionSpeed,
      fromText: buffer,
      id: blocks.length,
      speed,
      toText,
    });
    buffer = toText;
    delayBefore = 0;
  };

  steps.forEach((step) => {
    if (step.type === "T") {
      addBlock({
        deletionSpeed: step.speed,
        speed: step.speed,
        toText: buffer + step.text,
      });
      return;
    }

    if (step.type === "D") {
      const deleteCount =
        step.count >= 999 ? buffer.length : Math.min(step.count, buffer.length);
      addBlock({
        deletionSpeed: step.speed,
        speed: step.speed,
        toText: buffer.slice(0, Math.max(0, buffer.length - deleteCount)),
      });
      return;
    }

    if (step.type === "P") {
      delayBefore += step.duration;
    }
  });

  if (delayBefore > 0 && blocks.length > 0) {
    blocks[blocks.length - 1].delayAfter = delayBefore;
  }

  return blocks;
};

export const getFinalDraftText = (steps: SourceStep[]) =>
  buildAnimationBlocks(steps).at(-1)?.toText ?? "";
