import React from "react";
import Image from "next/image";

export function BocaCrestIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <Image
      src="/icons/boca.png"
      alt=""
      width={64}
      height={64}
      aria-hidden="true"
      className={`object-contain ${className}`}
    />
  );
}

export function MinecraftGrassIcon({
  className = "h-6 w-6",
}: {
  className?: string;
}) {
  return (
    <Image
      src="/icons/mc-grass.png"
      alt=""
      width={64}
      height={64}
      aria-hidden="true"
      style={{ imageRendering: "pixelated" }}
      className={`object-contain ${className}`}
    />
  );
}

export function MinecraftCakeIcon({
  className = "h-7 w-7",
}: {
  className?: string;
}) {
  return (
    <Image
      src="/icons/mc-cake.png"
      alt=""
      width={64}
      height={64}
      aria-hidden="true"
      style={{ imageRendering: "pixelated" }}
      className={`object-contain ${className}`}
    />
  );
}

export function MinecraftSteakIcon({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return (
    <Image
      src="/icons/mc-steak.png"
      alt=""
      width={64}
      height={64}
      aria-hidden="true"
      style={{ imageRendering: "pixelated" }}
      className={`object-contain ${className}`}
    />
  );
}

export function StardewJunimoIcon({
  className = "h-6 w-6",
}: {
  className?: string;
}) {
  return (
    <Image
      src="/icons/junimo.png"
      alt=""
      width={64}
      height={64}
      aria-hidden="true"
      style={{ imageRendering: "pixelated" }}
      className={`object-contain ${className}`}
    />
  );
}

export function MateIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Bombilla */}
      <path
        d="M14.5 9.5L18.8 3.2C19.1 2.8 19.6 2.7 20 3"
        stroke="#64748B"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {/* Yerba */}
      <ellipse cx="11.5" cy="9.2" rx="4.7" ry="1.6" fill="#5FA838" />
      {/* Virola metálica */}
      <path
        d="M6.5 9.6C6.5 10.6 8.7 11.4 11.5 11.4C14.3 11.4 16.5 10.6 16.5 9.6"
        stroke="#CBD5E1"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Cuerpo del mate (calabaza) */}
      <path
        d="M6.3 10.4C5.4 13.8 6.8 18.8 11.5 19.5C16.2 18.8 17.6 13.8 16.7 10.4C15.2 11.3 13.4 11.6 11.5 11.6C9.6 11.6 7.8 11.3 6.3 10.4Z"
        fill="#8B5A2B"
        stroke="#5D3A1B"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Base */}
      <path
        d="M8.7 19.4L8.2 21H14.8L14.3 19.4"
        fill="#5D3A1B"
        stroke="#4A2E14"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}
