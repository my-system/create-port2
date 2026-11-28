'use client';

import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { motion } from 'motion/react';
import { SITE_META } from '../data/site';
import { useLanguage } from '../i18n/LanguageContext';
import type { ProductionPlanSpec, StudioClockSnapshot } from '../utils/productionSlate';
import { cn } from '../utils/cn';

export interface LoggedTakeEntry {
  takeNumber: number;
  smpteLocked: string;
  projectTypeLabel: string;
  budgetLabel: string;
  formattedText: string;
}

interface ProductionDispatchDeskProps {
  plan: ProductionPlanSpec;
  paceLabel: string;
  studioClock: StudioClockSnapshot;
  emailCopied: boolean;
  onCopyEmail: () => void;
  loggedTakes: LoggedTakeEntry[];
  copiedTakeNumber: number | null;
  onCopyLoggedTake: (entry: LoggedTakeEntry) => void;
}

const PHASE_SWATCH: Record<ProductionPlanSpec['phases'][number]['id'], string> = {
  discovery: 'bg-[#F4F1EA]/40',
  design: 'bg-[#D98A3C]',
  engineering: 'bg-[#F4F1EA]/85',
  qa: 'bg-[#D98A3C]/45',
};

export function ProductionDispatchDesk({
  plan,
  paceLabel,
  studioClock,
  emailCopied,
  onCopyEmail,
  loggedTakes,
  copiedTakeNumber,
  onCopyLoggedTake,
}: ProductionDispatchDeskProps) {
  const { t } = useLanguage();
  const desk = t.contact.desk;

  const allDeliverables =
    desk.deliverablesByType[plan.projectTypeIdx] ?? desk.deliverablesByType[0];
  const visibleDeliverables = allDeliverables.slice(0, plan.deliverableCount);
  const durationDisplay = `${plan.durationWeeks[0]}–${plan.durationWeeks[1]} ${desk.weeksUnit}`;

  return (
    <aside
      data-testid="production-dispatch-desk"
      data-slate-code={plan.slateCode}
      className="flex flex-col gap-5"
    >
      {/* Live Production Scope Breakdown */}
      <div className="border border-white/[0.11] bg-[#121214]">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.09] px-5 py-3.5 font-mono-tabular text-[10px] tracking-[0.2em]">
          <span className="text-[#9A968E]">{desk.eyebrow}</span>
          <span className="whitespace-nowrap text-[#D98A3C]">{plan.slateCode}</span>
        </div>

        {/* Shoot Window & Reel Format */}
        <div className="grid grid-cols-2 divide-x divide-white/[0.09] border-b border-white/[0.09]">
          <div className="px-5 py-4">
            <p className="font-mono-tabular text-[9px] tracking-[0.22em] text-[#9A968E]">
              {desk.durationLabel}
            </p>
            <motion.p
              key={durationDisplay}
              initial={{ opacity: 0.4, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-1.5 font-serif text-2xl leading-none text-[#F4F1EA] sm:text-[1.75rem]"
            >
              {durationDisplay}
            </motion.p>
            <p className="mt-1.5 font-mono-tabular text-[10px] tracking-[0.14em] text-[#9A968E]">
              {plan.sprints} {desk.sprintsUnit} · {paceLabel}
            </p>
          </div>

          <div className="px-5 py-4">
            <p className="font-mono-tabular text-[9px] tracking-[0.22em] text-[#9A968E]">
              {plan.lensSpec}
            </p>
            <p className="mt-2 font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#F4F1EA]">
              {plan.reelFormat}
            </p>
            <p className="mt-2 font-mono-tabular text-[10px] tracking-[0.14em] text-[#D98A3C]">
              {String(plan.deliverableCount).padStart(2, '0')} REEL ITEMS
            </p>
          </div>
        </div>

        {/* Production Allocation Bar */}
        <div className="border-b border-white/[0.09] px-5 py-4">
          <div className="flex items-center justify-between font-mono-tabular text-[9px] tracking-[0.22em] text-[#9A968E]">
            <span>{desk.phaseHeading}</span>
            <span>100%</span>
          </div>

          <div
            aria-hidden="true"
            className="mt-3 flex h-2 w-full overflow-hidden bg-white/[0.06]"
          >
            {plan.phases.map((phase) => (
              <div
                key={phase.id}
                style={{ width: `${phase.percent}%` }}
                className={cn(
                  'h-full border-r border-[#0A0A0B] last:border-r-0 transition-all duration-300 ease-optical',
                  PHASE_SWATCH[phase.id],
                )}
              />
            ))}
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2">
            {plan.phases.map((phase) => (
              <div
                key={phase.id}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="flex min-w-0 items-center gap-2 text-[#9A968E]">
                  <span
                    aria-hidden="true"
                    className={cn('h-1.5 w-1.5 shrink-0', PHASE_SWATCH[phase.id])}
                  />
                  <span className="truncate">{desk.phases[phase.id]}</span>
                </span>
                <span className="font-mono-tabular text-[11px] text-[#F4F1EA]">
                  {phase.percent}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Included Deliverables */}
        <div className="px-5 py-4">
          <p className="font-mono-tabular text-[9px] tracking-[0.22em] text-[#9A968E]">
            {desk.deliverablesHeading}
          </p>
          <ol className="mt-3 divide-y divide-white/[0.06]">
            {visibleDeliverables.map((item, idx) => (
              <li
                key={item}
                className="flex items-baseline gap-3 py-2 text-xs leading-relaxed text-[#F4F1EA]/90 first:pt-0 last:pb-0"
              >
                <span className="font-mono-tabular text-[10px] tracking-[0.16em] text-[#D98A3C]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Director's Desk Live Palu Timezone & Direct Channels */}
      <div className="border border-white/[0.11] bg-[#121214] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5">
          <div>
            <p className="font-mono-tabular text-[9px] tracking-[0.22em] text-[#9A968E]">
              {desk.studioDeskLabel}
            </p>
            <p className="mt-1 font-mono-tabular text-[10px] tracking-[0.16em] text-[#D98A3C]">
              {studioClock.isStudioHours ? desk.studioOpen : desk.afterHours}
            </p>
          </div>
          <div className="text-right">
            <p
              data-testid="studio-wita-clock"
              className="font-mono-tabular text-lg font-medium tracking-[0.14em] text-[#F4F1EA]"
            >
              {studioClock.witaTime}
            </p>
            <p className="font-mono-tabular text-[9px] tracking-[0.2em] text-[#9A968E]">
              {studioClock.offsetLabel}
            </p>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
          <a
            href={SITE_META.links.email}
            className="font-mono-tabular text-xs text-[#F4F1EA] transition-colors hover:text-[#D98A3C]"
          >
            {SITE_META.email}
          </a>

          <button
            type="button"
            onClick={onCopyEmail}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 border border-white/[0.14] px-3 font-mono-tabular text-[10px] tracking-[0.16em] uppercase text-[#F4F1EA] transition-colors hover:border-[#D98A3C] hover:text-[#D98A3C] cursor-pointer whitespace-nowrap"
          >
            {emailCopied ? (
              <Check className="h-3 w-3 text-[#D98A3C]" strokeWidth={1.6} />
            ) : (
              <Copy className="h-3 w-3" strokeWidth={1.5} />
            )}
            <span>{emailCopied ? desk.emailCopied : desk.copyEmailBtn}</span>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.08] pt-3.5 font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-[#9A968E]">
          <a
            href={SITE_META.links.fastwork}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#D98A3C]"
          >
            <span>Fastwork</span>
            <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
          </a>
          <a
            href={SITE_META.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#D98A3C]"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
          </a>
          <a
            href={SITE_META.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#D98A3C]"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
          </a>
        </div>
      </div>

      {/* Session Logged Takes Archive (appears after 1st take is recorded) */}
      {loggedTakes.length > 0 && (
        <div
          data-testid="logged-takes-archive"
          className="border border-white/[0.11] bg-[#121214]"
        >
          <div className="flex items-center justify-between border-b border-white/[0.09] px-5 py-3 font-mono-tabular text-[10px] tracking-[0.2em]">
            <span className="text-[#9A968E]">{desk.takesLogHeading}</span>
            <span className="text-[#D98A3C]">
              {String(loggedTakes.length).padStart(2, '0')}
            </span>
          </div>

          <ul className="divide-y divide-white/[0.07]">
            {loggedTakes.map((entry) => {
              const padded = String(entry.takeNumber).padStart(2, '0');
              const isCopied = copiedTakeNumber === entry.takeNumber;
              return (
                <li
                  key={entry.takeNumber}
                  className="flex items-center justify-between gap-3 px-5 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-mono-tabular text-[10px] tracking-[0.18em] text-[#D98A3C]">
                      TAKE {padded} · {entry.smpteLocked}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#F4F1EA]/85">
                      {entry.projectTypeLabel} · {entry.budgetLabel}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onCopyLoggedTake(entry)}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 border border-white/[0.14] px-2.5 font-mono-tabular text-[10px] tracking-[0.14em] uppercase text-[#F4F1EA] transition-colors hover:border-[#D98A3C] hover:text-[#D98A3C] cursor-pointer whitespace-nowrap"
                  >
                    {isCopied ? (
                      <Check className="h-3 w-3 text-[#D98A3C]" strokeWidth={1.6} />
                    ) : (
                      <Copy className="h-3 w-3" strokeWidth={1.5} />
                    )}
                    <span>{isCopied ? desk.copiedTakeBtn : desk.copyTakeBtn}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </aside>
  );
}
