'use client';

import { motion } from 'motion/react';
import type { CapabilityVisualId } from '../utils/directorBench';

interface DirectorCraftVisualProps {
  visualId: CapabilityVisualId;
  activeIndex: string;
  deliverable: string;
  label: string;
}

export function DirectorCraftVisual({
  visualId,
  activeIndex,
  deliverable,
  label,
}: DirectorCraftVisualProps) {
  return (
    <div
      data-testid="director-craft-visual"
      data-visual={visualId}
      className="relative mb-6 overflow-hidden border border-white/[0.1] bg-[#0D0D0F]"
    >
      {/* Top Optical Plate Header */}
      <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5 font-mono-tabular text-[10px] tracking-[0.2em]">
        <span className="text-[#9A968E]">
          {label} · <span className="text-[#D98A3C]">{activeIndex}</span>
        </span>
        <span className="text-[#F4F1EA]/85">{deliverable}</span>
      </div>

      {/* Live Calibrated Schematic Stage */}
      <div className="relative h-[168px] w-full overflow-hidden px-4 py-3 sm:h-[184px] sm:px-6">
        {/* Subtle Calibration Grid Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(244,241,234,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,241,234,0.14) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />

        <motion.div
          key={visualId}
          initial={{ opacity: 0.35, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex h-full w-full items-center justify-center"
        >
          {visualId === 'cro-grid' && (
            <svg
              viewBox="0 0 520 140"
              className="h-full w-full max-w-[520px]"
              role="img"
              aria-label="Conversion architecture and editorial grid schematic"
            >
              {/* Wireframe Editorial Layout Blocks */}
              <rect x="16" y="18" width="160" height="104" fill="rgba(255,255,255,0.02)" stroke="rgba(244,241,234,0.18)" />
              <line x1="28" y1="38" x2="112" y2="38" stroke="#D98A3C" strokeWidth="2" />
              <line x1="28" y1="54" x2="152" y2="54" stroke="rgba(244,241,234,0.3)" strokeWidth="1.5" />
              <line x1="28" y1="68" x2="136" y2="68" stroke="rgba(244,241,234,0.22)" strokeWidth="1.5" />
              <rect x="28" y="88" width="76" height="20" fill="rgba(217,138,60,0.2)" stroke="#D98A3C" />
              <text x="41" y="101" fill="#D98A3C" fontSize="8" fontFamily="monospace" letterSpacing="1.6">
                CTA · 1:1
              </text>

              {/* Conversion Lift Curve */}
              <line x1="210" y1="116" x2="498" y2="116" stroke="rgba(244,241,234,0.2)" />
              <line x1="210" y1="22" x2="210" y2="116" stroke="rgba(244,241,234,0.2)" />
              <path
                d="M 210 108 C 272 104, 315 84, 368 58 C 414 36, 452 28, 494 24"
                fill="none"
                stroke="#D98A3C"
                strokeWidth="2.2"
              />
              <path
                d="M 210 108 C 272 104, 315 84, 368 58 C 414 36, 452 28, 494 24 L 494 116 L 210 116 Z"
                fill="rgba(217,138,60,0.1)"
              />
              <circle cx="368" cy="58" r="3.5" fill="#F4F1EA" stroke="#D98A3C" strokeWidth="1.5" />
              <circle cx="494" cy="24" r="4" fill="#D98A3C" />
              <text x="220" y="34" fill="#9A968E" fontSize="8.5" fontFamily="monospace" letterSpacing="1.5">
                FRICTION REDUCTION · CRO LIFT
              </text>
              <text x="434" y="16" fill="#D98A3C" fontSize="8.5" fontFamily="monospace" letterSpacing="1.2">
                PEAK FOCUS
              </text>
            </svg>
          )}

          {visualId === 'motion-curve' && (
            <svg
              viewBox="0 0 520 140"
              className="h-full w-full max-w-[520px]"
              role="img"
              aria-label="60fps optical cubic-bezier easing curve schematic"
            >
              {/* Coordinate Axes */}
              <line x1="36" y1="118" x2="484" y2="118" stroke="rgba(244,241,234,0.22)" />
              <line x1="36" y1="18" x2="36" y2="118" stroke="rgba(244,241,234,0.22)" />

              {/* Control Tangent Handles */}
              <line x1="36" y1="118" x2="108" y2="24" stroke="rgba(217,138,60,0.45)" strokeDasharray="3 3" />
              <line x1="484" y1="24" x2="170" y2="24" stroke="rgba(217,138,60,0.45)" strokeDasharray="3 3" />
              <circle cx="108" cy="24" r="3.5" fill="#0D0D0F" stroke="#D98A3C" strokeWidth="1.5" />
              <circle cx="170" cy="24" r="3.5" fill="#0D0D0F" stroke="#D98A3C" strokeWidth="1.5" />

              {/* Optical Easing Curve (0.16, 1, 0.3, 1) */}
              <path
                d="M 36 118 C 108 24, 170 24, 484 24"
                fill="none"
                stroke="#F4F1EA"
                strokeWidth="2.2"
              />

              {/* Frame Ticks along top */}
              {[120, 210, 300, 390, 484].map((xPos, i) => (
                <g key={xPos}>
                  <line x1={xPos} y1="114" x2={xPos} y2="122" stroke="rgba(244,241,234,0.3)" />
                  <text x={xPos - 10} y="134" fill="#9A968E" fontSize="8" fontFamily="monospace">
                    {`${(i + 1) * 12}F`}
                  </text>
                </g>
              ))}

              <circle cx="36" cy="118" r="3.5" fill="#D98A3C" />
              <circle cx="484" cy="24" r="4" fill="#D98A3C" />

              <text x="230" y="54" fill="#D98A3C" fontSize="9" fontFamily="monospace" letterSpacing="1.6">
                CUBIC-BEZIER(0.16, 1, 0.3, 1)
              </text>
              <text x="230" y="70" fill="#9A968E" fontSize="8.5" fontFamily="monospace" letterSpacing="1.4">
                60FPS COMPOSITOR · GPU TRANSFORM ONLY
              </text>
            </svg>
          )}

          {visualId === 'stat-bell' && (
            <svg
              viewBox="0 0 520 140"
              className="h-full w-full max-w-[520px]"
              role="img"
              aria-label="Applied statistics Gaussian distribution and anomaly region schematic"
            >
              {/* Baseline */}
              <line x1="24" y1="114" x2="496" y2="114" stroke="rgba(244,241,234,0.24)" />

              {/* Confidence Interval Shading (±1σ) */}
              <path
                d="M 188 114 L 188 54 C 216 28, 238 22, 260 22 C 282 22, 304 28, 332 54 L 332 114 Z"
                fill="rgba(217,138,60,0.14)"
              />

              {/* Right Tail Anomaly Region (> +2σ) */}
              <path
                d="M 398 114 L 398 100 C 424 108, 456 112, 492 113 L 492 114 Z"
                fill="rgba(229,72,77,0.35)"
              />

              {/* Gaussian Normal Curve */}
              <path
                d="M 28 113 C 88 112, 134 102, 168 74 C 204 44, 228 22, 260 22 C 292 22, 316 44, 352 74 C 386 102, 432 112, 492 113"
                fill="none"
                stroke="#F4F1EA"
                strokeWidth="2.2"
              />

              {/* Mean μ & Sigma Markers */}
              <line x1="260" y1="18" x2="260" y2="114" stroke="#D98A3C" strokeDasharray="3 3" />
              <line x1="188" y1="54" x2="188" y2="114" stroke="rgba(217,138,60,0.45)" strokeDasharray="2 3" />
              <line x1="332" y1="54" x2="332" y2="114" stroke="rgba(217,138,60,0.45)" strokeDasharray="2 3" />
              <circle cx="260" cy="22" r="3.5" fill="#D98A3C" />
              <circle cx="412" cy="104" r="3.5" fill="#E5484D" />

              <text x="255" y="130" fill="#D98A3C" fontSize="9" fontFamily="monospace">
                μ
              </text>
              <text x="178" y="130" fill="#9A968E" fontSize="8.5" fontFamily="monospace">
                -1σ
              </text>
              <text x="322" y="130" fill="#9A968E" fontSize="8.5" fontFamily="monospace">
                +1σ
              </text>
              <text x="394" y="92" fill="#E5484D" fontSize="8" fontFamily="monospace" letterSpacing="1.2">
                ANOMALY &gt;2σ
              </text>
              <text x="28" y="30" fill="#9A968E" fontSize="8.5" fontFamily="monospace" letterSpacing="1.5">
                B.STAT INFERENCE · CM1–CM3 BI
              </text>
            </svg>
          )}

          {visualId === 'ai-pipeline' && (
            <svg
              viewBox="0 0 520 140"
              className="h-full w-full max-w-[520px]"
              role="img"
              aria-label="Agentic rapid prototyping 4-stage production pipeline"
            >
              {/* Connecting Backbone */}
              <line x1="68" y1="70" x2="452" y2="70" stroke="rgba(244,241,234,0.22)" strokeWidth="1.5" />
              <line x1="68" y1="70" x2="328" y2="70" stroke="#D98A3C" strokeWidth="2" />

              {[
                { x: 68, code: '01', name: 'SPEC', active: true },
                { x: 196, code: '02', name: 'BUILD', active: true },
                { x: 324, code: '03', name: 'AUTO QA', active: true },
                { x: 452, code: '04', name: 'SHIP', active: false },
              ].map((node) => (
                <g key={node.code}>
                  <rect
                    x={node.x - 42}
                    y="44"
                    width="84"
                    height="52"
                    fill="#0A0A0B"
                    stroke={node.active ? '#D98A3C' : 'rgba(244,241,234,0.28)'}
                    strokeWidth={node.active ? '1.5' : '1'}
                  />
                  <text
                    x={node.x}
                    y="64"
                    textAnchor="middle"
                    fill="#D98A3C"
                    fontSize="8.5"
                    fontFamily="monospace"
                    letterSpacing="1.6"
                  >
                    {node.code}
                  </text>
                  <text
                    x={node.x}
                    y="81"
                    textAnchor="middle"
                    fill="#F4F1EA"
                    fontSize="9.5"
                    fontFamily="monospace"
                    letterSpacing="1.4"
                  >
                    {node.name}
                  </text>
                </g>
              ))}

              <text x="26" y="24" fill="#9A968E" fontSize="8.5" fontFamily="monospace" letterSpacing="1.5">
                AGENTIC ORCHESTRATION · DETERMINISTIC QA PIPELINE
              </text>
              <text x="26" y="124" fill="#D98A3C" fontSize="8.5" fontFamily="monospace" letterSpacing="1.5">
                TYPESCRIPT STRICT · ZERO-DEFECT HANDOFF
              </text>
            </svg>
          )}
        </motion.div>
      </div>
    </div>
  );
}
