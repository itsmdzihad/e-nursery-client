import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "full" | "compact" | "mark";
  className?: string;
}

const TreeMarkSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 88 76"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <ellipse
      cx="44"
      cy="32"
      rx="31"
      ry="22"
      className="fill-[#4d8c57] dark:fill-[#49a858]"
    />
    <circle
      cx="24"
      cy="37"
      r="14"
      className="fill-[#62ab67] dark:fill-[#5ec46a]"
    />
    <circle
      cx="64"
      cy="36"
      r="14.5"
      className="fill-[#3c7b49] dark:fill-[#3e9450]"
    />
    <circle
      cx="36"
      cy="21"
      r="13.5"
      className="fill-[#73c377] dark:fill-[#63d857]"
    />
    <circle
      cx="54"
      cy="22"
      r="12"
      className="fill-[#59a65d] dark:fill-[#52ba5c]"
    />
    <circle
      cx="44"
      cy="14"
      r="9.5"
      className="fill-[#86d289] dark:fill-[#8de682]"
    />
    <circle cx="33" cy="19" r="3.8" fill="#bfedd0" opacity="0.65" />
    <circle
      cx="75"
      cy="17"
      r="2.2"
      className="fill-[#73c377] dark:fill-[#63d857]"
    />
    <circle
      cx="13"
      cy="21"
      r="1.8"
      className="fill-[#5b6e61] dark:fill-[#b9c8bd]"
      opacity="0.75"
    />
    <path
      d="M44 68 C43.5 55 43.5 43 44 31 M44 50 L31 37 M44 45 L56 33 M37 43 L33 34 M50 38 L55 28"
      className="stroke-[#173f2d] dark:stroke-[#eef7ef]"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = "full",
  className,
}) => {
  if (variant === "mark") {
    return (
      <div
        className={cn(
          "inline-flex items-center justify-center select-none",
          className,
        )}
        aria-label="E-Nursery"
      >
        <TreeMarkSvg className="h-full w-full" />
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div
        className={cn("inline-flex items-center gap-2.5 select-none", className)}
        aria-label="E-Nursery Plant Supply Co."
      >
        <TreeMarkSvg className="h-10 w-11 shrink-0" />
        <div className="leading-none">
          <div className="flex items-center gap-1 text-base font-extrabold tracking-[0.14em] text-[#59b860] dark:text-[#63d857]">
            <span>E-NURSERY</span>
            <span className="inline-block size-1.5 rounded-full bg-[#5b6e61] dark:bg-[#b9c8bd]" />
          </div>
          <p className="mt-0.5 font-serif text-[11px] font-semibold italic tracking-wide text-[#4da854] dark:text-[#8de682]">
            Plant Supply Co.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex flex-col items-center justify-center select-none",
        className,
      )}
      aria-label="E-Nursery Plant Supply Co."
    >
      <svg
        viewBox="0 0 340 132"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-auto max-w-full"
      >
        <g transform="translate(170 38)">
          <ellipse
            cx="0"
            cy="-4"
            rx="34"
            ry="23"
            className="fill-[#4d8c57] dark:fill-[#49a858]"
          />
          <circle
            cx="-21"
            cy="3"
            r="15"
            className="fill-[#62ab67] dark:fill-[#5ec46a]"
          />
          <circle
            cx="21"
            cy="2"
            r="15.5"
            className="fill-[#3c7b49] dark:fill-[#3e9450]"
          />
          <circle
            cx="-8"
            cy="-16"
            r="14"
            className="fill-[#73c377] dark:fill-[#63d857]"
          />
          <circle
            cx="11"
            cy="-14"
            r="13"
            className="fill-[#59a65d] dark:fill-[#52ba5c]"
          />
          <circle
            cx="0"
            cy="-22"
            r="10"
            className="fill-[#86d289] dark:fill-[#8de682]"
          />
          <circle cx="-12" cy="-18" r="4" fill="#bfedd0" opacity="0.65" />
          <circle
            cx="32"
            cy="-16"
            r="2.2"
            className="fill-[#73c377] dark:fill-[#63d857]"
          />
          <circle
            cx="-33"
            cy="-12"
            r="1.8"
            className="fill-[#5b6e61] dark:fill-[#b9c8bd]"
            opacity="0.75"
          />
          <path
            d="M0 32 C-0.5 19 -0.5 7 0 -5 M0 16 L-14 3 M0 11 L13 -2 M-7 9 L-11 0 M7 4 L12 -7"
            className="stroke-[#173f2d] dark:stroke-[#eef7ef]"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        <text
          x="170"
          y="102"
          textAnchor="middle"
          className="fill-[#5db864] dark:fill-[#63d857]"
          fontFamily="ui-rounded, 'Nunito', 'Segoe UI', system-ui, sans-serif"
          fontWeight="800"
          fontSize="32"
          letterSpacing="5"
        >
          E-NURSERY
        </text>

        <g className="fill-[#5b6e61] dark:fill-[#b9c8bd]">
          <circle cx="80" cy="80" r="2.5" />
          <circle cx="128" cy="80" r="2.5" />
          <circle cx="162" cy="80" r="2.5" />
          <circle cx="194" cy="102" r="2.5" />
          <circle cx="205" cy="100" r="2.5" />
          <circle cx="244" cy="80" r="2.5" />
          <circle cx="277" cy="102" r="2.5" />
          <circle cx="303" cy="80" r="2.5" />
        </g>

        <text
          x="170"
          y="123"
          textAnchor="middle"
          className="fill-[#52ad59] dark:fill-[#8de682]"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontStyle="italic"
          fontWeight="700"
          fontSize="14"
          letterSpacing="0.8"
        >
          Plant Supply Co.
        </text>
      </svg>
    </div>
  );
};
