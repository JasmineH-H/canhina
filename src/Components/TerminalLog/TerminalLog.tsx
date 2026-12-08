import { useEffect, useMemo, useRef, useState } from "react";
import { SUBMISSION_ID } from "../SubmissionComplete/submissionDetails";
import type { RewriteStats } from "../TextBox/rewriteStats";
import "./TerminalLog.css";

const CHARACTER_PRINT_DELAY = 24;
const SHUTDOWN_DELAY = 5000;
const SHUTDOWN_ANIMATION_DURATION = 3350;
const LOG_COLUMNS = 34;
const SECTION_DIVIDER = "=".repeat(LOG_COLUMNS);

type TerminalLogProps = {
  onShutdownComplete: () => void;
  rewriteStats: RewriteStats;
  submissionCount: number;
};

function formatField(label: string, value: number | string) {
  const text = String(value);
  return label + text.padStart(Math.max(LOG_COLUMNS - label.length, text.length + 2));
}

export default function TerminalLog({
  onShutdownComplete,
  rewriteStats,
  submissionCount,
}: TerminalLogProps) {
  const logRef = useRef<HTMLPreElement | null>(null);
  const logText = useMemo(() => {
    const {
      netWordChange, outputWords, rewrittenSections, sourceWords, totalSections,
      wordReduction, wordsAdded, wordsRemoved,
    } = rewriteStats;
    const sectionCount = [rewrittenSections, totalSections]
      .map((count) => String(count).padStart(2, "0"))
      .join("/");
    const signedWordChange = netWordChange > 0 ? `+${netWordChange}` : netWordChange;

    return `${SECTION_DIVIDER}
SYS_AUDIT   RPT V2.0
${formatField("ACCESS:", "GRANTED")}
${formatField("CLEARANCE:", "LEVEL4")}

${SECTION_DIVIDER}
[I]  CASE_INTAKE
${formatField("APPLICATION ID", SUBMISSION_ID)}
${formatField("APPLICATION TYPE", "WORK PERMIT")}
${formatField("RECORD CLASS", "PROTECTED B")}
${formatField("SUBMISSION", "RECEIVED")}
${formatField("COMPLETENESS CHECK", "PENDING")}
${formatField("ELIGIBILITY REVIEW", "NOT STARTED")}
${formatField("FINAL DECISION", "PENDING")}

${SECTION_DIVIDER}
[II]  GLOBAL METRICS
${formatField("LEDGER:", submissionCount.toLocaleString("en-US"))}
${formatField("INCR_STATUS:", "ACTIVE")}
${formatField("DAILY_PROC:", "14,203U")}

${formatField("UID:", "5241882-ALPHA")}
${formatField("TODAY_RANK:", "#08421")}

SYS_NOTICE >>>>>>
YOU: 8421ST USER TDY

${SECTION_DIVIDER}
[III]  DATA_REDUCTION
${formatField("REWRITES", sectionCount)}
${formatField("SOURCE WORDS", sourceWords)}
${formatField("OUTPUT WORDS", outputWords)}

${formatField("WORDS REMOVED", wordsRemoved)}
${formatField("WORDS ADDED", wordsAdded)}
${formatField("NET WORD CHANGE", signedWordChange)}
${formatField("WORD REDUCTION", `${wordReduction.toFixed(1)}%`)}

${SECTION_DIVIDER}
[IV]  FINAL_CHECK
${formatField("STATUS:", "[RECEIVED]")}`;
  }, [rewriteStats, submissionCount]);
  const [visibleCharacterCount, setVisibleCharacterCount] = useState(0);
  const [isShuttingDown, setIsShuttingDown] = useState(false);

  useEffect(() => {
    const printTimer = window.setInterval(() => {
      setVisibleCharacterCount((currentCount) => {
        if (currentCount >= logText.length) {
          window.clearInterval(printTimer);
          return currentCount;
        }

        return currentCount + 1;
      });
    }, CHARACTER_PRINT_DELAY);

    return () => window.clearInterval(printTimer);
  }, [logText]);

  useEffect(() => {
    if (visibleCharacterCount < logText.length || isShuttingDown) {
      return;
    }

    const shutdownTimer = window.setTimeout(() => {
      setIsShuttingDown(true);
    }, SHUTDOWN_DELAY);

    return () => window.clearTimeout(shutdownTimer);
  }, [isShuttingDown, logText.length, visibleCharacterCount]);

  useEffect(() => {
    if (!isShuttingDown) {
      return;
    }

    const completeTimer = window.setTimeout(() => {
      onShutdownComplete();
    }, SHUTDOWN_ANIMATION_DURATION);

    return () => window.clearTimeout(completeTimer);
  }, [isShuttingDown, onShutdownComplete]);

  useEffect(() => {
    logRef.current?.scrollTo({
      top: logRef.current.scrollHeight,
    });
  }, [visibleCharacterCount]);

  return (
    <div
      className={isShuttingDown ? "log-container shutdown" : "log-container"}
    >
      <pre className="log" ref={logRef} aria-live="polite">
        <span className="log-text">
          {logText.slice(0, visibleCharacterCount)}
        </span>
        {visibleCharacterCount < logText.length && (
          <span className="terminal-cursor" aria-hidden="true">
            █
          </span>
        )}
      </pre>
    </div>
  );
}
