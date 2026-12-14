/**
 * The fountain, drawn by @GoldfishThumb1 in Illustrator for 1.7.9.
 *
 * Generated from his layered .ai file: every shape, colour and gradient is his.
 * The water was delivered on its own layers, which carry `fy-*` classes for the
 * animation in `styles.css`:
 *
 * - `fy-water`  the three water layers (top, middle, bottom)
 * - `fy-sheet`  a falling sheet of water; `fy-shine` > `fy-flow` is the light
 *               running down it, clipped to the sheet
 * - `fy-ripple` a ring where the water lands
 * - `fy-pool`   the gold surface in each bowl
 * - `fy-wet`    the pale highlights where a stem goes under the water
 *
 * Every id carries the same prefix so nothing clashes with other SVG on the
 * page. Regenerate this file from the artwork rather than editing it by hand.
 */
import type { CSSProperties } from "react";

/** Per-element animation offset, read by the `fy-*` rules as `var(--d)`. */
const d = (delay: string) => ({ "--d": delay }) as CSSProperties;

export function FountainArt() {
  return (
    <svg
      className="fy-fountain relative z-10 block h-auto w-full"
      viewBox="270 70 740 890"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient
          id="fy-g1"
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          r="1"
          gradientTransform="matrix(259.47 0 0 259.47 642 829.58)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.25" stopColor="#c39e31" />
          <stop offset="0.75" stopColor="#88621d" />
          <stop offset="1" stopColor="#643d10" />
        </radialGradient>
        <linearGradient
          id="fy-g2"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(433.97 59.594 -59.594 433.97 365.11 745.25)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.11" stopColor="#d9b74a" />
          <stop offset="0.28" stopColor="#e6cc79" />
          <stop offset="0.45" stopColor="#f6e7b4" />
          <stop offset="0.79" stopColor="#e1c569" />
          <stop offset="1" stopColor="#d2ad36" />
        </linearGradient>
        <linearGradient
          id="fy-g4"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(43.902 3.991 3.991 -43.902 598.95 791.27)"
        >
          <stop offset="0" stopColor="#787878" />
          <stop offset="0.43" stopColor="#ffffff" />
          <stop offset="1" stopColor="#787878" />
        </linearGradient>
        <mask id="fy-k3" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="6000" height="6000">
          <path d="M-2000 -2000H4000V4000H-2000Z" fill="url(#fy-g4)" />
        </mask>
        <linearGradient
          id="fy-g5"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(43.902 3.991 3.991 -43.902 598.95 791.27)"
        >
          <stop offset="0" stopColor="#f6e7b4" />
          <stop offset="1" stopColor="#f6e7b4" />
        </linearGradient>
        <linearGradient
          id="fy-g7"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(44.224 -4.020 4.020 44.224 596.11 706.06)"
        >
          <stop offset="0" stopColor="#cccccc" />
          <stop offset="0.43" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cccccc" />
        </linearGradient>
        <mask id="fy-k6" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="6000" height="6000">
          <path d="M-2000 -2000H4000V4000H-2000Z" fill="url(#fy-g7)" />
        </mask>
        <linearGradient
          id="fy-g8"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(44.224 -4.020 4.020 44.224 596.11 706.06)"
        >
          <stop offset="0" stopColor="#dcbb53" />
          <stop offset="0.43" stopColor="#f6e7b4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g9"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(90.155 46.606 -46.606 90.155 584.33 601.22)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.11" stopColor="#d9b74a" />
          <stop offset="0.28" stopColor="#e6cc79" />
          <stop offset="0.45" stopColor="#f6e7b4" />
          <stop offset="0.79" stopColor="#e1c569" />
          <stop offset="1" stopColor="#d2ad36" />
        </linearGradient>
        <linearGradient
          id="fy-g10"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(40.803 0.687 -0.687 40.803 603.27 577.21)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.43" stopColor="#f6e7b4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <radialGradient
          id="fy-g11"
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          r="1"
          fx="-0.977"
          fy="0.212"
          gradientTransform="matrix(0 62.692 -205.23 0 642.41 476.3)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.25" stopColor="#c39e31" />
          <stop offset="0.75" stopColor="#88621d" />
          <stop offset="1" stopColor="#643d10" />
        </radialGradient>
        <linearGradient
          id="fy-g12"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(414 0 0 414 433 441.06)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.11" stopColor="#d9b74a" />
          <stop offset="0.28" stopColor="#e6cc79" />
          <stop offset="0.45" stopColor="#f6e7b4" />
          <stop offset="0.79" stopColor="#e1c569" />
          <stop offset="1" stopColor="#d2ad36" />
        </linearGradient>
        <linearGradient
          id="fy-g13"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(85 0 0 85 452 761.5)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g14"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(123 0 0 123 439 764.5)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g15"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(168 0 0 168 431 769.5)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g16"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(301.98 0 0 301.98 456.24 778.83)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g17"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(413 0 0 413 436.5 791.17)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g18"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-111.5 -0 0 111.5 849.5 764.5)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g19"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-168 -0 0 168 857.5 769.5)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g20"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-301.98 -0 0 301.98 832.26 778.83)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g21"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-413 -0 0 413 852 791.17)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-m22"
          gradientUnits="userSpaceOnUse"
          x1="463.26"
          y1="453.48"
          x2="496.73"
          y2="771.94"
        >
          <stop offset="0.04" stopColor="#d3ad34" />
          <stop offset="0.12" stopColor="#d5b13f" />
          <stop offset="0.29" stopColor="#f0dd9e" />
          <stop offset="0.38" stopColor="#f7e9b8" />
          <stop offset="0.46" stopColor="#f6e7b3" />
          <stop offset="0.54" stopColor="#efdb9a" />
          <stop offset="0.71" stopColor="#dbba50" />
          <stop offset="0.79" stopColor="#d5b039" />
          <stop offset="0.96" stopColor="#d4ae35" />
        </linearGradient>
        <linearGradient
          id="fy-m23"
          gradientUnits="userSpaceOnUse"
          x1="814.65"
          y1="453.26"
          x2="781.15"
          y2="772.03"
        >
          <stop offset="0.04" stopColor="#d6b23d" />
          <stop offset="0.12" stopColor="#dec05d" />
          <stop offset="0.21" stopColor="#dbbb54" />
          <stop offset="0.29" stopColor="#d5b13a" />
          <stop offset="0.38" stopColor="#ddbd55" />
          <stop offset="0.46" stopColor="#ebd488" />
          <stop offset="0.54" stopColor="#f3e3aa" />
          <stop offset="0.62" stopColor="#efdc9d" />
          <stop offset="0.79" stopColor="#d6b344" />
          <stop offset="0.88" stopColor="#d1ab31" />
          <stop offset="0.96" stopColor="#d3ad33" />
        </linearGradient>
        <linearGradient
          id="fy-g24"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(30.316 0 0 30.316 614.68 363.5)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.43" stopColor="#f6e7b4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g25"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(60 0 0 60 609 457.39)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.43" stopColor="#f6e7b4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <radialGradient
          id="fy-g26"
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          r="1"
          gradientTransform="matrix(84.798 0 0 84.798 640.65 257.5)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.25" stopColor="#c39e31" />
          <stop offset="0.75" stopColor="#88621d" />
          <stop offset="1" stopColor="#643d10" />
        </radialGradient>
        <linearGradient
          id="fy-g27"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(234 0 0 234 523 242.28)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.11" stopColor="#d9b74a" />
          <stop offset="0.28" stopColor="#e6cc79" />
          <stop offset="0.45" stopColor="#f6e7b4" />
          <stop offset="0.79" stopColor="#e1c569" />
          <stop offset="1" stopColor="#d2ad36" />
        </linearGradient>
        <linearGradient
          id="fy-g28"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(54.569 0 0 54.569 533.39 441.13)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g29"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(78.802 0 0 78.802 525.1 443.05)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g30"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(107.5 0 0 107.5 520 446.24)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g31"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(105.43 0 0 105.43 539.55 436.8)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g32"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(152.67 0 0 152.67 523.39 440.53)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g33"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(208.62 0 0 208.62 513.44 446.75)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g34"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-81.308 -0 0 81.308 769.11 450.01)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g35"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-79.749 -0 0 79.749 754.37 442.7)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g36"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-115.37 -0 0 115.37 766.56 445.59)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g37"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-157.56 -0 0 157.56 774.06 450.41)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g38"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-107.5 -0 0 107.5 768.5 446.24)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g39"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-105.43 -0 0 105.43 748.95 436.8)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g40"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-152.67 -0 0 152.67 765.11 440.53)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g41"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-208.62 -0 0 208.62 775.06 446.75)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-m42"
          gradientUnits="userSpaceOnUse"
          x1="602.65"
          y1="268.55"
          x2="491.58"
          y2="405.71"
        >
          <stop offset="0.04" stopColor="#c99d26" />
          <stop offset="0.12" stopColor="#ead9a2" />
          <stop offset="0.21" stopColor="#e6d190" />
          <stop offset="0.29" stopColor="#d8b74e" />
          <stop offset="0.38" stopColor="#e0c25f" />
          <stop offset="0.46" stopColor="#f1de9f" />
          <stop offset="0.54" stopColor="#f2e1a8" />
          <stop offset="0.71" stopColor="#d6b33f" />
          <stop offset="0.79" stopColor="#d1aa2d" />
          <stop offset="0.96" stopColor="#d3ad33" />
        </linearGradient>
        <linearGradient
          id="fy-m43"
          gradientUnits="userSpaceOnUse"
          x1="714.52"
          y1="244.71"
          x2="746.93"
          y2="449.33"
        >
          <stop offset="0.04" stopColor="#ca9f1a" />
          <stop offset="0.12" stopColor="#e9d183" />
          <stop offset="0.21" stopColor="#f2e0a4" />
          <stop offset="0.29" stopColor="#e2c76c" />
          <stop offset="0.38" stopColor="#d7b441" />
          <stop offset="0.46" stopColor="#e0c363" />
          <stop offset="0.54" stopColor="#efdc9b" />
          <stop offset="0.62" stopColor="#f2e1a7" />
          <stop offset="0.79" stopColor="#d5b241" />
          <stop offset="0.88" stopColor="#d2ac32" />
          <stop offset="0.96" stopColor="#d3ae34" />
        </linearGradient>
        <linearGradient
          id="fy-g44"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(30.207 0 0 30.207 570.94 245.59)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g45"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(40.98 0 0 40.98 569.02 247.55)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g46"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(40.203 0 0 40.203 576.36 241.73)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g47"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(57.938 0 0 57.938 570.29 244.03)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g48"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(78.94 0 0 78.94 566.56 247.87)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g49"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-40.98 -0 0 40.98 710.04 247.55)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g50"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-40.203 -0 0 40.203 702.7 241.73)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g51"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-57.938 -0 0 57.938 708.77 244.03)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g52"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(-78.94 -0 0 78.94 712.5 247.87)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.17" stopColor="#f6e7b4" />
          <stop offset="0.65" stopColor="#d4af37" />
          <stop offset="0.79" stopColor="#f2e0a4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-m53"
          gradientUnits="userSpaceOnUse"
          x1="613.85"
          y1="120.18"
          x2="579.54"
          y2="248.23"
        >
          <stop offset="0.04" stopColor="#b98401" />
          <stop offset="0.12" stopColor="#c0900d" />
          <stop offset="0.21" stopColor="#cea62c" />
          <stop offset="0.38" stopColor="#edd892" />
          <stop offset="0.46" stopColor="#f4e4ad" />
          <stop offset="0.54" stopColor="#efdb99" />
          <stop offset="0.62" stopColor="#e1c467" />
          <stop offset="0.71" stopColor="#d7b340" />
          <stop offset="0.79" stopColor="#d2ab2f" />
          <stop offset="0.96" stopColor="#d4af38" />
        </linearGradient>
        <linearGradient
          id="fy-m54"
          gradientUnits="userSpaceOnUse"
          x1="675.7"
          y1="120.03"
          x2="696.26"
          y2="249.82"
        >
          <stop offset="0.04" stopColor="#b57c00" />
          <stop offset="0.12" stopColor="#b98303" />
          <stop offset="0.21" stopColor="#c59612" />
          <stop offset="0.29" stopColor="#d0a92e" />
          <stop offset="0.46" stopColor="#eeda92" />
          <stop offset="0.54" stopColor="#f5e5af" />
          <stop offset="0.62" stopColor="#f0dea2" />
          <stop offset="0.79" stopColor="#d6b445" />
          <stop offset="0.88" stopColor="#d3ae36" />
          <stop offset="0.96" stopColor="#d4af36" />
        </linearGradient>
        <linearGradient
          id="fy-g55"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(19.101 0 0 19.101 624.3 190.13)"
        >
          <stop offset="0" stopColor="#d4af37" />
          <stop offset="0.43" stopColor="#f6e7b4" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient
          id="fy-g57"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(19.101 0 0 19.101 624.3 252)"
        >
          <stop offset="0" stopColor="#5e5e5e" />
          <stop offset="0.43" stopColor="#ffffff" />
          <stop offset="1" stopColor="#5e5e5e" />
        </linearGradient>
        <mask id="fy-k56" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="6000" height="6000">
          <path d="M-2000 -2000H4000V4000H-2000Z" fill="url(#fy-g57)" />
        </mask>
        <linearGradient
          id="fy-g58"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientTransform="matrix(19.101 0 0 19.101 624.3 252)"
        >
          <stop offset="0" stopColor="#f6e7b4" />
          <stop offset="1" stopColor="#f6e7b4" />
        </linearGradient>
        <radialGradient
          id="fy-g59"
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          r="1"
          gradientTransform="matrix(17 0 0 17 632 102)"
        >
          <stop offset="0" stopColor="#f6e7b4" />
          <stop offset="1" stopColor="#d4af37" />
        </radialGradient>
        <linearGradient
          id="fy-flow-shine"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="0"
          y2="96"
          spreadMethod="repeat"
        >
          <stop offset="0" stopColor="#fff6d8" stopOpacity="0" />
          <stop offset="0.38" stopColor="#fff6d8" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff6d8" stopOpacity="0.62" />
          <stop offset="0.62" stopColor="#fff6d8" stopOpacity="0" />
          <stop offset="0.8" stopColor="#5c4200" stopOpacity="0.16" />
          <stop offset="1" stopColor="#5c4200" stopOpacity="0" />
        </linearGradient>
        <clipPath id="fy-sheet-clip-0">
          <path d="M470 475C445.9 525 452.08 763 452.08 763L452.08 763C482.52 778 518.04 758 518.04 758L518.04 758C504.09 676 487 481 487 481L487 481L501 462L531 465L518 460L487 456Z" />
        </clipPath>
        <clipPath id="fy-sheet-clip-1">
          <path d="M760 460L747 465L777.98 462L791 481C791 481 772.91 676 758.96 758L758.96 758C758.96 758 794.48 778 824.92 763L824.92 763C824.92 763 833.1 526 809 476L809 476L793 456Z" />
        </clipPath>
        <clipPath id="fy-sheet-clip-2">
          <path d="M563 253L552 263C539.88 294.89 544.41 442.09 544.41 442.09L544.41 442.09C559.72 451.66 577.58 438.9 577.58 438.9L577.58 438.9C570.56 386.61 566 266 566 266L566 266L570 256L578 255L571 253Z" />
        </clipPath>
        <clipPath id="fy-sheet-clip-3">
          <path d="M713 250L707 253L719 254L725 263C725 263 718.37 386.61 709.64 438.9L709.64 438.9C709.64 438.9 731.86 451.66 750.9 442.09L750.9 442.09C750.9 442.09 754.08 289.89 739 258L739 258L729 249Z" />
        </clipPath>
        <clipPath id="fy-sheet-clip-4">
          <path d="M603 136C582.31 161.86 580 243 580 243L580 243C590 247 597 243 597 243L597 243C595 186 604 152 609 140L609 140C614 128 622 131 622 131L622 131L623 128C621.76 127.38 620.15 126.96 618.26 126.96L618.26 126.96C614.06 126.96 608.53 129.09 603 136" />
        </clipPath>
        <clipPath id="fy-sheet-clip-5">
          <path d="M659.79 128L660.79 131C660.79 131 668.79 128 673.79 140L673.79 140C678.79 152 687 187 685 244L685 244C685 244 692.79 247 702.79 243L702.79 243C702.79 243 700.48 161.86 679.79 136L679.79 136C674.26 129.09 668.73 126.96 664.52 126.96L664.52 126.96C662.64 126.96 661.02 127.38 659.79 128" />
        </clipPath>
      </defs>
      <g id="fy-shadow">
        <path
          d="M292 903C292 874.28 447.36 851 639 851C830.64 851 986 874.28 986 903C986 931.72 830.64 955 639 955C447.36 955 292 931.72 292 903"
          fill="#0c0a08"
        />
      </g>
      <g id="fy-bottom-bowl">
        <path
          d="M642 739.5C445.66 739.5 286.5 727.24 286.5 796L286.5 796C286.5 864.76 445.66 920.5 642 920.5L642 920.5C838.34 920.5 997.5 864.76 997.5 796L997.5 796C997.5 745.31 911.03 738.65 786.91 738.65L786.91 738.65C742.66 738.65 693.6 739.5 642 739.5"
          fill="url(#fy-g1)"
        />
        <path
          d="M286.5 796C286.5 727.24 445.66 739.5 642 739.5C838.34 739.5 997.5 727.24 997.5 796C997.5 864.76 838.34 920.5 642 920.5C445.66 920.5 286.5 864.76 286.5 796Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M282 783C282 840.44 442.28 887 640 887L640 887C837.72 887 998 840.44 998 783L998 783C998 725.56 837.72 679 640 679L640 679C442.28 679 282 725.56 282 783"
          fill="url(#fy-g2)"
        />
        <path
          d="M282 783C282 725.56 442.28 679 640 679C837.72 679 998 725.56 998 783C998 840.44 837.72 887 640 887C442.28 887 282 840.44 282 783Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M289 783C289 731.64 446.15 690 640 690C833.85 690 991 731.64 991 783C991 834.36 833.85 876 640 876C446.15 876 289 834.36 289 783"
          fill="#0c0a08"
        />
        <path
          d="M405 789C405 757.52 510.21 732 640 732C769.79 732 875 757.52 875 789C875 820.48 769.79 846 640 846C510.21 846 405 820.48 405 789"
          fill="#d4af37"
          className="fy-pool"
          id="fy-pool-bottom"
        />
        <path
          d="M320.5 765.5C320.5 720.76 463.54 684.5 640 684.5C816.45 684.5 959.5 720.76 959.5 765.5C959.5 810.24 816.45 846.5 640 846.5C463.54 846.5 320.5 810.24 320.5 765.5Z"
          fill="none"
          stroke="#d4af37"
          strokeWidth="2"
        />
      </g>
      <g id="fy-bottom-stem">
        <g opacity="0.28" className="fy-wet">
          <path
            d="M597 749L573 841C573 841 669 848 701 841L684 750C684 750 628 785 597 749"
            fill="#f6e7b4"
          />
        </g>
        <g opacity="0.28" className="fy-wet">
          <path
            d="M588 844L600 757.5C600.13 756.69 606.33 750.5 606.98 750.01C617 742.5 638 738.5 652 743.5C657.73 745.55 645 842 645 842C645 842 609 842 588 844"
            fill="url(#fy-g5)"
            mask="url(#fy-k3)"
          />
        </g>
        <path
          d="M701 630C701 630 662 643 579 630L597.5 747.5L597.55 747.5C598.53 759.74 617.38 769.5 640.5 769.5C662.99 769.5 681.43 760.26 683.33 748.5L683.5 748.5Z"
          fill="#d4af37"
        />
        <path
          d="M701 630C701 630 662 643 579 630L597.5 747.5L597.55 747.5C598.53 759.74 617.38 769.5 640.5 769.5C662.99 769.5 681.43 760.26 683.33 748.5L683.5 748.5L701 630Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M600 752C600.13 752.81 606.33 759 606.98 759.49L606.98 759.49C617 767 638 771 652 766L652 766C657.73 763.95 638 654 638 654L638 654C638 654 603 653 584 641L584 641Z"
          fill="url(#fy-g8)"
          mask="url(#fy-k6)"
        />
        <path
          d="M579 630C579 642.7 606.31 653 640 653L640 653C673.69 653 701 642.7 701 630L701 630C701 617.3 673.69 607 640 607L640 607C606.31 607 579 617.3 579 630"
          fill="url(#fy-g9)"
        />
        <path
          d="M579 630C579 617.3 606.31 607 640 607C673.69 607 701 617.3 701 630C701 642.7 673.69 653 640 653C606.31 653 579 642.7 579 630Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M597 508.5L597 627.5C597 633.02 616.25 637.5 640 637.5C663.75 637.5 683 633.02 683 627.5L683 508.5Z"
          fill="#d4af37"
        />
        <path
          d="M597 508.5L597 627.5C597 633.02 616.25 637.5 640 637.5C663.75 637.5 683 633.02 683 627.5L683 508.5L597 508.5Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M597 507.5C597 501.98 616.25 497.5 640 497.5C663.75 497.5 683 501.98 683 507.5C683 513.02 663.75 517.5 640 517.5C616.25 517.5 597 513.02 597 507.5"
          fill="#d4af37"
        />
        <path
          d="M597 507.5C597 501.98 616.25 497.5 640 497.5C663.75 497.5 683 501.98 683 507.5C683 513.02 663.75 517.5 640 517.5C616.25 517.5 597 513.02 597 507.5Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M599 629C599 629 611 638 651 635.5L651 635.5L651 521C651 521 624 524 600.86 519L600.86 519Z"
          fill="url(#fy-g10)"
        />
      </g>
      <g id="fy-middle-bowl">
        <path
          d="M641.16 415.91C527.63 415.91 435.6 408.82 435.6 448.58L435.6 448.58C435.6 488.34 527.63 520.57 641.16 520.57L641.16 520.57C754.68 520.57 846.71 488.34 846.71 448.58L846.71 448.58C846.71 419.27 796.72 415.42 724.95 415.42L724.95 415.42C699.36 415.42 670.99 415.91 641.16 415.91"
          fill="url(#fy-g11)"
        />
        <path
          d="M435.6 448.58C435.6 408.82 527.63 415.91 641.16 415.91C754.68 415.91 846.71 408.82 846.71 448.58C846.71 488.34 754.68 520.57 641.16 520.57C527.63 520.57 435.6 488.34 435.6 448.58Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M433 441.07C433 474.28 525.68 501.2 640 501.2L640 501.2C754.32 501.2 847 474.28 847 441.07L847 441.07C847 407.85 754.32 380.93 640 380.93L640 380.93C525.68 380.93 433 407.85 433 441.07"
          fill="url(#fy-g12)"
        />
        <path
          d="M433 441.06C433 407.85 525.68 380.93 640 380.93C754.32 380.93 847 407.85 847 441.06C847 474.28 754.32 501.2 640 501.2C525.68 501.2 433 474.28 433 441.06Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M437.05 441.06C437.05 411.37 527.91 387.29 640 387.29C752.09 387.29 842.95 411.37 842.95 441.06C842.95 470.76 752.09 494.84 640 494.84C527.91 494.84 437.05 470.76 437.05 441.06"
          fill="#0c0a08"
        />
        <path
          d="M503.12 445.53C503.12 427.33 563.96 412.58 639 412.58C714.04 412.58 774.88 427.33 774.88 445.53C774.88 463.74 714.04 478.49 639 478.49C563.96 478.49 503.12 463.74 503.12 445.53"
          fill="#d4af37"
          className="fy-pool"
        />
        <path
          d="M455.26 430.95C455.26 405.08 537.97 384.11 640 384.11C742.03 384.11 824.74 405.08 824.74 430.95C824.74 456.81 742.03 477.78 640 477.78C537.97 477.78 455.26 456.81 455.26 430.95Z"
          fill="none"
          stroke="#d4af37"
          strokeWidth="2"
        />
      </g>
      <g id="fy-water-bottom" className="fy-water">
        <g opacity="0.39">
          <path
            d="M536.5 761.5C536.5 766.47 517.7 770.5 494.5 770.5C471.3 770.5 452.5 766.47 452.5 761.5C452.5 756.53 471.3 752.5 494.5 752.5C517.7 752.5 536.5 756.53 536.5 761.5Z"
            fill="none"
            stroke="url(#fy-g13)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("0.00s")}
          />
        </g>
        <g opacity="0.8">
          <path
            d="M561.5 764.5C561.5 771.72 534.19 777.57 500.5 777.57C466.81 777.57 439.5 771.72 439.5 764.5C439.5 757.28 466.81 751.43 500.5 751.43C534.19 751.43 561.5 757.28 561.5 764.5Z"
            fill="none"
            stroke="url(#fy-g14)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("2.23s")}
          />
        </g>
        <g opacity="0.8">
          <path
            d="M598.5 769.5C598.5 776.72 561.12 782.57 515 782.57C468.88 782.57 431.5 776.72 431.5 769.5C431.5 762.28 468.88 756.43 515 756.43C561.12 756.43 598.5 762.28 598.5 769.5Z"
            fill="none"
            stroke="url(#fy-g15)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("1.86s")}
          />
        </g>
        <g opacity="0.8">
          <path
            d="M757.72 778.83C757.72 796.64 690.34 811.08 607.23 811.08C524.11 811.08 456.74 796.64 456.74 778.83C456.74 761.02 524.11 746.58 607.23 746.58C690.34 746.58 757.72 761.02 757.72 778.83Z"
            fill="none"
            stroke="url(#fy-g16)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("1.49s")}
          />
        </g>
        <g opacity="0.8">
          <path
            d="M849 791.17C849 808.98 756.77 823.42 643 823.42C529.23 823.42 437 808.98 437 791.17C437 773.36 529.23 758.92 643 758.92C756.77 758.92 849 773.36 849 791.17Z"
            fill="none"
            stroke="url(#fy-g17)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("1.12s")}
          />
        </g>
        <g opacity="0.39">
          <path
            d="M738.5 764.5C738.5 771.72 763.24 777.57 793.75 777.57C824.26 777.57 849 771.72 849 764.5C849 757.28 824.26 751.43 793.75 751.43C763.24 751.43 738.5 757.28 738.5 764.5Z"
            fill="none"
            stroke="url(#fy-g18)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("0.75s")}
          />
        </g>
        <g opacity="0.8">
          <path
            d="M690 769.5C690 776.72 727.38 782.57 773.5 782.57C819.62 782.57 857 776.72 857 769.5C857 762.28 819.62 756.43 773.5 756.43C727.38 756.43 690 762.28 690 769.5Z"
            fill="none"
            stroke="url(#fy-g19)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("0.38s")}
          />
        </g>
        <g opacity="0.8">
          <path
            d="M530.78 778.83C530.78 796.64 598.16 811.08 681.27 811.08C764.39 811.08 831.76 796.64 831.76 778.83C831.76 761.02 764.39 746.58 681.27 746.58C598.16 746.58 530.78 761.02 530.78 778.83Z"
            fill="none"
            stroke="url(#fy-g20)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("0.01s")}
          />
        </g>
        <g opacity="0.8">
          <path
            d="M439.5 791.17C439.5 808.98 531.73 823.42 645.5 823.42C759.27 823.42 851.5 808.98 851.5 791.17C851.5 773.36 759.27 758.92 645.5 758.92C531.73 758.92 439.5 773.36 439.5 791.17Z"
            fill="none"
            stroke="url(#fy-g21)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("2.24s")}
          />
        </g>
        <path
          d="M470 475C445.9 525 452.08 763 452.08 763L452.08 763C482.52 778 518.04 758 518.04 758L518.04 758C504.09 676 487 481 487 481L487 481L501 462L531 465L518 460L487 456Z"
          fill="url(#fy-m22)"
          className="fy-sheet"
        />
        <g clipPath="url(#fy-sheet-clip-0)" className="fy-shine">
          <rect
            className="fy-flow"
            x="441.9"
            y="360.0"
            width="93.1"
            height="422.0"
            fill="url(#fy-flow-shine)"
            style={d("-0.00s")}
          />
        </g>
        <path
          d="M760 460L747 465L777.98 462L791 481C791 481 772.91 676 758.96 758L758.96 758C758.96 758 794.48 778 824.92 763L824.92 763C824.92 763 833.1 526 809 476L809 476L793 456Z"
          fill="url(#fy-m23)"
          className="fy-sheet"
        />
        <g clipPath="url(#fy-sheet-clip-1)" className="fy-shine">
          <rect
            className="fy-flow"
            x="743.0"
            y="360.0"
            width="94.1"
            height="422.0"
            fill="url(#fy-flow-shine)"
            style={d("-0.29s")}
          />
        </g>
      </g>
      <g id="fy-middle-stem">
        <g opacity="0.61" className="fy-wet">
          <path
            d="M610.5 437.5C610.5 437.5 639.14 451 669 438L668.64 475.5C668.64 475.5 641 480 609.5 475.5Z"
            fill="#eedeab"
          />
        </g>
        <path
          d="M610.97 279.43L610.97 434.14C610.97 437.86 623.97 440.89 640 440.89C656.03 440.89 669.03 437.86 669.03 434.14L669.03 279.43Z"
          fill="#d4af37"
        />
        <path
          d="M610.97 279.43L610.97 434.14C610.97 437.86 623.97 440.89 640 440.89C656.03 440.89 669.03 437.86 669.03 434.14L669.03 279.43L610.97 279.43Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M610.97 278.75C610.97 275.02 623.97 272 640 272C656.03 272 669.03 275.02 669.03 278.75C669.03 282.48 656.03 285.5 640 285.5C623.97 285.5 610.97 282.48 610.97 278.75"
          fill="#d4af37"
        />
        <path
          d="M610.97 278.75C610.97 275.02 623.97 272 640 272C656.03 272 669.03 275.02 669.03 278.75C669.03 282.48 656.03 285.5 640 285.5C623.97 285.5 610.97 282.48 610.97 278.75Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M614.68 435.82C614.68 435.82 618.47 439 645 439L645 439L645 289.33C645 289.33 629.84 289.33 614.68 288L614.68 288Z"
          fill="url(#fy-g24)"
        />
        <g opacity="0.69" className="fy-wet">
          <path
            d="M610 437L609 476C609 476 638 480 669 476L669 437C669 437 642 449 610 437"
            fill="url(#fy-g25)"
          />
        </g>
      </g>
      <g id="fy-top-bowl">
        <path
          d="M640.65 228.06C576.49 228.06 524.47 224.05 524.47 246.52L524.47 246.52C524.47 269 576.49 287.21 640.65 287.21L640.65 287.21C704.82 287.21 756.84 269 756.84 246.52L756.84 246.52C756.84 229.96 728.58 227.78 688.01 227.78L688.01 227.78C673.55 227.78 657.52 228.06 640.65 228.06"
          fill="url(#fy-g26)"
        />
        <path
          d="M524.47 246.52C524.47 224.05 576.49 228.06 640.65 228.06C704.82 228.06 756.84 224.05 756.84 246.52C756.84 269 704.82 287.21 640.65 287.21C576.49 287.21 524.47 269 524.47 246.52Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M523 242.28C523 261.05 575.38 276.26 640 276.26L640 276.26C704.62 276.26 757 261.05 757 242.28L757 242.28C757 223.5 704.62 208.29 640 208.29L640 208.29C575.38 208.29 523 223.5 523 242.28"
          fill="url(#fy-g27)"
        />
        <path
          d="M523 242.28C523 223.5 575.38 208.29 640 208.29C704.62 208.29 757 223.5 757 242.28C757 261.05 704.62 276.26 640 276.26C575.38 276.26 523 261.05 523 242.28Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M525.29 242.28C525.29 225.49 576.65 211.88 640 211.88C703.35 211.88 754.71 225.49 754.71 242.28C754.71 259.06 703.35 272.67 640 272.67C576.65 272.67 525.29 259.06 525.29 242.28"
          fill="#0c0a08"
        />
        <path
          d="M563.2 244.24C563.2 233.95 597.58 225.61 640 225.61C682.42 225.61 716.8 233.95 716.8 244.24C716.8 254.52 682.42 262.86 640 262.86C597.58 262.86 563.2 254.52 563.2 244.24"
          fill="#d4af37"
          className="fy-pool"
        />
        <path
          d="M535.58 236.56C535.58 221.94 582.33 210.08 640 210.08C697.67 210.08 744.42 221.94 744.42 236.56C744.42 251.18 697.67 263.03 640 263.03C582.33 263.03 535.58 251.18 535.58 236.56Z"
          fill="none"
          stroke="#d4af37"
          strokeWidth="2"
        />
      </g>
      <g id="fy-water-middle" className="fy-water">
        <g opacity="0.56">
          <path
            d="M587.46 441.13C587.46 444.3 575.47 446.87 560.68 446.87C545.88 446.87 533.89 444.3 533.89 441.13C533.89 437.96 545.88 435.39 560.68 435.39C575.47 435.39 587.46 437.96 587.46 441.13Z"
            fill="none"
            stroke="url(#fy-g28)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("1.87s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M603.4 443.05C603.4 447.65 585.99 451.38 564.5 451.38C543.02 451.38 525.6 447.65 525.6 443.05C525.6 438.44 543.02 434.71 564.5 434.71C585.99 434.71 603.4 438.44 603.4 443.05Z"
            fill="none"
            stroke="url(#fy-g29)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("1.50s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M627 446.24C627 450.84 603.16 454.57 573.75 454.57C544.34 454.57 520.5 450.84 520.5 446.24C520.5 441.63 544.34 437.9 573.75 437.9C603.16 437.9 627 441.63 627 446.24Z"
            fill="none"
            stroke="url(#fy-g30)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("1.13s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M644.48 436.8C644.48 442.98 621.1 447.99 592.26 447.99C563.43 447.99 540.05 442.98 540.05 436.8C540.05 430.62 563.43 425.61 592.26 425.61C621.1 425.61 644.48 430.62 644.48 436.8Z"
            fill="none"
            stroke="url(#fy-g31)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("0.76s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M675.56 440.53C675.56 449.51 641.61 456.78 599.72 456.78C557.84 456.78 523.89 449.51 523.89 440.53C523.89 431.56 557.84 424.28 599.72 424.28C641.61 424.28 675.56 431.56 675.56 440.53Z"
            fill="none"
            stroke="url(#fy-g32)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("0.39s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M721.56 446.75C721.56 455.72 675.08 463 617.75 463C560.42 463 513.94 455.72 513.94 446.75C513.94 437.77 560.42 430.5 617.75 430.5C675.08 430.5 721.56 437.77 721.56 446.75Z"
            fill="none"
            stroke="url(#fy-g33)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("0.02s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M688.3 450.01C688.3 453.58 706.28 456.47 728.46 456.47C750.64 456.47 768.61 453.58 768.61 450.01C768.61 446.44 750.64 443.55 728.46 443.55C706.28 443.55 688.3 446.44 688.3 450.01Z"
            fill="none"
            stroke="url(#fy-g34)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("2.25s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M675.12 442.7C675.12 447.49 692.75 451.37 714.5 451.37C736.24 451.37 753.87 447.49 753.87 442.7C753.87 437.91 736.24 434.03 714.5 434.03C692.75 434.03 675.12 437.91 675.12 442.7Z"
            fill="none"
            stroke="url(#fy-g35)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("1.88s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M651.69 445.59C651.69 452.55 677.29 458.18 708.87 458.18C740.46 458.18 766.06 452.55 766.06 445.59C766.06 438.64 740.46 433 708.87 433C677.29 433 651.69 438.64 651.69 445.59Z"
            fill="none"
            stroke="url(#fy-g36)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("1.51s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M617 450.41C617 457.36 652.05 463 695.28 463C738.51 463 773.56 457.36 773.56 450.41C773.56 443.45 738.51 437.82 695.28 437.82C652.05 437.82 617 443.45 617 450.41Z"
            fill="none"
            stroke="url(#fy-g37)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("1.14s")}
          />
        </g>
        <g opacity="0.82">
          <path
            d="M661.5 446.24C661.5 450.84 685.34 454.57 714.75 454.57C744.16 454.57 768 450.84 768 446.24C768 441.63 744.16 437.9 714.75 437.9C685.34 437.9 661.5 441.63 661.5 446.24Z"
            fill="none"
            stroke="url(#fy-g38)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("0.77s")}
          />
        </g>
        <g opacity="0.82">
          <path
            d="M644.02 436.8C644.02 442.98 667.4 447.99 696.24 447.99C725.07 447.99 748.45 442.98 748.45 436.8C748.45 430.62 725.07 425.61 696.24 425.61C667.4 425.61 644.02 430.62 644.02 436.8Z"
            fill="none"
            stroke="url(#fy-g39)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("0.40s")}
          />
        </g>
        <g opacity="0.82">
          <path
            d="M612.94 440.53C612.94 449.51 646.89 456.78 688.78 456.78C730.66 456.78 764.61 449.51 764.61 440.53C764.61 431.56 730.66 424.28 688.78 424.28C646.89 424.28 612.94 431.56 612.94 440.53Z"
            fill="none"
            stroke="url(#fy-g40)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("0.03s")}
          />
        </g>
        <g opacity="0.82">
          <path
            d="M566.94 446.75C566.94 455.72 613.42 463 670.75 463C728.08 463 774.56 455.72 774.56 446.75C774.56 437.77 728.08 430.5 670.75 430.5C613.42 430.5 566.94 437.77 566.94 446.75Z"
            fill="none"
            stroke="url(#fy-g41)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("2.26s")}
          />
        </g>
        <path
          d="M563 253L552 263C539.88 294.89 544.41 442.09 544.41 442.09L544.41 442.09C559.72 451.66 577.58 438.9 577.58 438.9L577.58 438.9C570.56 386.61 566 266 566 266L566 266L570 256L578 255L571 253Z"
          fill="url(#fy-m42)"
          className="fy-sheet"
        />
        <g clipPath="url(#fy-sheet-clip-2)" className="fy-shine">
          <rect
            className="fy-flow"
            x="535.9"
            y="157.0"
            width="46.1"
            height="298.7"
            fill="url(#fy-flow-shine)"
            style={d("-0.58s")}
          />
        </g>
        <path
          d="M713 250L707 253L719 254L725 263C725 263 718.37 386.61 709.64 438.9L709.64 438.9C709.64 438.9 731.86 451.66 750.9 442.09L750.9 442.09C750.9 442.09 754.08 289.89 739 258L739 258L729 249Z"
          fill="url(#fy-m43)"
          className="fy-sheet"
        />
        <g clipPath="url(#fy-sheet-clip-3)" className="fy-shine">
          <rect
            className="fy-flow"
            x="703.0"
            y="153.0"
            width="55.1"
            height="302.7"
            fill="url(#fy-flow-shine)"
            style={d("-0.87s")}
          />
        </g>
      </g>
      <g id="fy-water-top" className="fy-water">
        <g opacity="0.56">
          <path
            d="M600.64 245.59C600.64 248.43 594.11 250.73 586.04 250.73C577.98 250.73 571.44 248.43 571.44 245.59C571.44 242.74 577.98 240.44 586.04 240.44C594.11 240.44 600.64 242.74 600.64 245.59Z"
            fill="none"
            stroke="url(#fy-g44)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("1.89s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M609.5 247.55C609.5 250.4 600.55 252.7 589.51 252.7C578.47 252.7 569.52 250.4 569.52 247.55C569.52 244.71 578.47 242.41 589.51 242.41C600.55 242.41 609.5 244.71 609.5 247.55Z"
            fill="none"
            stroke="url(#fy-g45)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("1.52s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M616.06 241.73C616.06 245.55 607.29 248.64 596.46 248.64C585.64 248.64 576.86 245.55 576.86 241.73C576.86 237.92 585.64 234.82 596.46 234.82C607.29 234.82 616.06 237.92 616.06 241.73Z"
            fill="none"
            stroke="url(#fy-g46)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("1.15s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M627.73 244.03C627.73 249.57 614.99 254.07 599.26 254.07C583.54 254.07 570.79 249.57 570.79 244.03C570.79 238.49 583.54 234 599.26 234C614.99 234 627.73 238.49 627.73 244.03Z"
            fill="none"
            stroke="url(#fy-g47)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("0.78s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M645 247.87C645 253.41 627.55 257.9 606.03 257.9C584.51 257.9 567.06 253.41 567.06 247.87C567.06 242.33 584.51 237.84 606.03 237.84C627.55 237.84 645 242.33 645 247.87Z"
            fill="none"
            stroke="url(#fy-g48)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("0.41s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M669.56 247.55C669.56 250.4 678.51 252.7 689.55 252.7C700.59 252.7 709.54 250.4 709.54 247.55C709.54 244.71 700.59 242.41 689.55 242.41C678.51 242.41 669.56 244.71 669.56 247.55Z"
            fill="none"
            stroke="url(#fy-g49)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("0.04s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M663 241.73C663 245.55 671.77 248.64 682.6 248.64C693.42 248.64 702.2 245.55 702.2 241.73C702.2 237.92 693.42 234.82 682.6 234.82C671.77 234.82 663 237.92 663 241.73Z"
            fill="none"
            stroke="url(#fy-g50)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("2.27s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M651.33 244.03C651.33 249.57 664.07 254.07 679.8 254.07C695.52 254.07 708.27 249.57 708.27 244.03C708.27 238.49 695.52 234 679.8 234C664.07 234 651.33 238.49 651.33 244.03Z"
            fill="none"
            stroke="url(#fy-g51)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("1.90s")}
          />
        </g>
        <g opacity="0.56">
          <path
            d="M634.06 247.87C634.06 253.41 651.51 257.9 673.03 257.9C694.55 257.9 712 253.41 712 247.87C712 242.33 694.55 237.84 673.03 237.84C651.51 237.84 634.06 242.33 634.06 247.87Z"
            fill="none"
            stroke="url(#fy-g52)"
            strokeWidth="1"
            className="fy-ripple"
            style={d("1.53s")}
          />
        </g>
        <path
          d="M603 136C582.31 161.86 580 243 580 243L580 243C590 247 597 243 597 243L597 243C595 186 604 152 609 140L609 140C614 128 622 131 622 131L622 131L623 128C621.76 127.38 620.15 126.96 618.26 126.96L618.26 126.96C614.06 126.96 608.53 129.09 603 136"
          fill="url(#fy-m53)"
          className="fy-sheet"
        />
        <g clipPath="url(#fy-sheet-clip-4)" className="fy-shine">
          <rect
            className="fy-flow"
            x="576.0"
            y="31.0"
            width="51.0"
            height="220.0"
            fill="url(#fy-flow-shine)"
            style={d("-1.16s")}
          />
        </g>
        <path
          d="M659.79 128L660.79 131C660.79 131 668.79 128 673.79 140L673.79 140C678.79 152 687 187 685 244L685 244C685 244 692.79 247 702.79 243L702.79 243C702.79 243 700.48 161.86 679.79 136L679.79 136C674.26 129.09 668.73 126.96 664.52 126.96L664.52 126.96C662.64 126.96 661.02 127.38 659.79 128"
          fill="url(#fy-m54)"
          className="fy-sheet"
        />
        <g clipPath="url(#fy-sheet-clip-5)" className="fy-shine">
          <rect
            className="fy-flow"
            x="655.8"
            y="31.0"
            width="51.0"
            height="220.0"
            fill="url(#fy-flow-shine)"
            style={d("-1.45s")}
          />
        </g>
      </g>
      <g id="fy-top-stem">
        <path
          d="M622 135.07L622 238.23C622 240.55 630.06 242.42 640 242.42C649.94 242.42 658 240.55 658 238.23L658 135.07Z"
          fill="#d4af37"
        />
        <path
          d="M622 135.07L622 238.23C622 240.55 630.06 242.42 640 242.42C649.94 242.42 658 240.55 658 238.23L658 135.07L622 135.07Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M622 134.65C622 132.34 630.06 130.47 640 130.47C649.94 130.47 658 132.34 658 134.65C658 136.96 649.94 138.84 640 138.84C630.06 138.84 622 136.96 622 134.65"
          fill="#d4af37"
        />
        <path
          d="M622 134.65C622 132.34 630.06 130.47 640 130.47C649.94 130.47 658 132.34 658 134.65C658 136.96 649.94 138.84 640 138.84C630.06 138.84 622 136.96 622 134.65Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M624.3 238.4C624.3 238.4 626.32 241 643.03 241L643.03 241L643.4 140.1C643.4 140.1 633.85 140.1 624.3 139.26L624.3 139.26Z"
          fill="url(#fy-g55)"
        />
        <g opacity="0.32" className="fy-wet">
          <path
            d="M624.3 241L624.3 262C624.3 262 626.69 263 643.4 263L643 243C643 243 634 244 624.3 241"
            fill="url(#fy-g58)"
            mask="url(#fy-k56)"
          />
        </g>
        <path
          d="M608 111.5C608 93.83 622.33 79.5 640 79.5C657.67 79.5 672 93.83 672 111.5C672 129.17 657.67 143.5 640 143.5C622.33 143.5 608 129.17 608 111.5"
          fill="#d4af37"
        />
        <path
          d="M608 111.5C608 93.83 622.33 79.5 640 79.5C657.67 79.5 672 93.83 672 111.5C672 129.17 657.67 143.5 640 143.5C622.33 143.5 608 129.17 608 111.5Z"
          fill="none"
          stroke="#0c0a08"
          strokeWidth="1"
        />
        <path
          d="M615 102C615 111.39 622.61 119 632 119L632 119C641.39 119 649 111.39 649 102L649 102C649 92.61 641.39 85 632 85L632 85C622.61 85 615 92.61 615 102"
          fill="url(#fy-g59)"
        />
        <g opacity="0.38" className="fy-wet">
          <path
            d="M622 241L622 262C622 262 645 265 658 262L658 241C658 241 639 247 622 241"
            fill="#f6e7b4"
          />
        </g>
      </g>
    </svg>
  );
}
