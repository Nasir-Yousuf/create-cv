import React, { useState, useEffect } from "react";
import { X, Minus, Maximize2, Minimize2 } from "lucide-react";

/**
 * MacBook-style section container with traffic-light window controls:
 * - Red (Close): removes/hides the section
 * - Yellow (Minimize): collapses/expands the section body
 * - Green (Expand): opens the section in a focused fullscreen overlay
 */
export const WizardSectionCard = ({
  id,
  stepNumber,
  title,
  subtitle,
  badge,
  headerActions,
  onRemove,
  defaultMinimized = false,
  isMinimized: controlledMinimized,
  onToggleMinimize,
  children,
  className = "",
}) => {
  const [internalMinimized, setInternalMinimized] = useState(defaultMinimized);
  const [isExpanded, setIsExpanded] = useState(false);

  const isMinimized =
    controlledMinimized !== undefined ? controlledMinimized : internalMinimized;

  const handleToggleMinimize = () => {
    if (onToggleMinimize) {
      onToggleMinimize();
    } else {
      setInternalMinimized((prev) => !prev);
    }
  };

  useEffect(() => {
    if (!isExpanded) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsExpanded(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isExpanded]);

  const cardHeader = (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800/80">
      <div className="flex items-center gap-3 min-w-0">
        {/* MacBook-style Traffic-Light Window Controls */}
        <div
          className="group/lights flex items-center gap-1.5 shrink-0 px-2 py-1 rounded-full bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70"
          role="group"
          aria-label={`${title} window controls`}
        >
          {onRemove && (
            <button
              type="button"
              onClick={() => {
                setIsExpanded(false);
                onRemove(id);
              }}
              title="Remove / hide this section"
              aria-label={`Remove ${title} section`}
              className="w-3.5 h-3.5 rounded-full bg-[#ff5f56] hover:bg-[#e0443e] border border-[#e0443e]/60 flex items-center justify-center text-[#4c0002] transition-transform active:scale-90 cursor-pointer"
            >
              <X className="w-2.5 h-2.5 stroke-[2.5] opacity-0 group-hover/lights:opacity-100 transition-opacity" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (isExpanded) {
                setIsExpanded(false);
              } else {
                handleToggleMinimize();
              }
            }}
            title={isMinimized ? "Restore section" : "Minimize section"}
            aria-label={isMinimized ? `Restore ${title}` : `Minimize ${title}`}
            className="w-3.5 h-3.5 rounded-full bg-[#ffbd2e] hover:bg-[#dea123] border border-[#dea123]/60 flex items-center justify-center text-[#5c3c00] transition-transform active:scale-90 cursor-pointer"
          >
            <Minus className="w-2.5 h-2.5 stroke-[2.5] opacity-0 group-hover/lights:opacity-100 transition-opacity" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (isMinimized && !isExpanded) {
                if (onToggleMinimize) onToggleMinimize();
                else setInternalMinimized(false);
              }
              setIsExpanded((prev) => !prev);
            }}
            title={isExpanded ? "Exit fullscreen" : "Expand section"}
            aria-label={isExpanded ? `Exit fullscreen ${title}` : `Expand ${title}`}
            className="w-3.5 h-3.5 rounded-full bg-[#27c93f] hover:bg-[#1aab29] border border-[#1aab29]/60 flex items-center justify-center text-[#004d0a] transition-transform active:scale-90 cursor-pointer"
          >
            {isExpanded ? (
              <Minimize2 className="w-2 h-2 stroke-[2.5] opacity-0 group-hover/lights:opacity-100 transition-opacity" />
            ) : (
              <Maximize2 className="w-2 h-2 stroke-[2.5] opacity-0 group-hover/lights:opacity-100 transition-opacity" />
            )}
          </button>
        </div>

        {/* Section Title & Step Badge */}
        <div
          onClick={isMinimized ? handleToggleMinimize : undefined}
          className={`flex items-center gap-2 min-w-0 ${isMinimized ? "cursor-pointer" : ""}`}
        >
          {stepNumber !== undefined && (
            <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-xs font-bold shrink-0">
              {stepNumber}
            </span>
          )}
          {badge && <span className="text-base shrink-0">{badge}</span>}
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 truncate">
              {title}
            </h2>
            {subtitle && !isMinimized && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {subtitle}
              </p>
            )}
          </div>
          {isMinimized && (
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 italic shrink-0">
              (Minimized — click yellow dot to expand)
            </span>
          )}
        </div>
      </div>

      {/* Right-aligned section actions (e.g. Add button, AI button) */}
      {!isMinimized && headerActions && (
        <div className="flex items-center gap-2 flex-wrap">{headerActions}</div>
      )}
    </div>
  );

  if (isExpanded) {
    return (
      <div
        className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fade-in"
        onClick={(e) => {
          if (e.target === e.currentTarget) setIsExpanded(false);
        }}
      >
        <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-4 sm:p-6 space-y-4">
          {cardHeader}
          <div className="pt-1">{children}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`pt-4 border-t border-slate-200/80 dark:border-slate-800 ${className}`}
    >
      {cardHeader}
      {!isMinimized && <div className="mt-4">{children}</div>}
    </div>
  );
};

export default WizardSectionCard;
