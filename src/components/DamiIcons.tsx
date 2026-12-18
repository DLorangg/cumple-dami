import React from "react";

export function BocaCrestIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 26"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Contorno escudo */}
      <path
        d="M12 1.5L21 4.5V12.2C21 18.1 17 22.4 12 24.5C7 22.4 3 18.1 3 12.2V4.5L12 1.5Z"
        fill="#153E90"
        stroke="#F7C948"
        strokeWidth="1.5"
      />
      {/* Franja amarilla horizontal */}
      <path d="M3.6 10.2H20.4V15H3.6V10.2Z" fill="#F7C948" />
      {/* Estrellitas superiores */}
      <circle cx="8" cy="7.2" r="0.9" fill="#F7C948" />
      <circle cx="12" cy="6.2" r="1" fill="#F7C948" />
      <circle cx="16" cy="7.2" r="0.9" fill="#F7C948" />
      {/* Texto CABJ minimalista */}
      <text
        x="12"
        y="13.8"
        textAnchor="middle"
        fill="#153E90"
        fontSize="4.2"
        fontWeight="900"
        fontFamily="system-ui, sans-serif"
        letterSpacing="0.3"
      >
        CABJ
      </text>
      {/* Estrellitas inferiores */}
      <circle cx="9.5" cy="18.3" r="0.85" fill="#F7C948" />
      <circle cx="14.5" cy="18.3" r="0.85" fill="#F7C948" />
    </svg>
  );
}

export function MinecraftGrassIcon({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Base tierra */}
      <rect x="1" y="1" width="14" height="14" rx="1" fill="#7B502A" />
      {/* Sombras tierra */}
      <rect x="3" y="7" width="2" height="2" fill="#5D3A1B" />
      <rect x="10" y="9" width="2" height="2" fill="#5D3A1B" />
      <rect x="6" y="11" width="2" height="2" fill="#5D3A1B" />
      <rect x="12" y="12" width="2" height="2" fill="#9A683B" />
      <rect x="2" y="11" width="2" height="2" fill="#9A683B" />
      {/* Pasto superior */}
      <rect x="1" y="1" width="14" height="4" fill="#63AA39" />
      <rect x="1" y="1" width="14" height="2" fill="#79C447" />
      {/* Borde irregular del pasto */}
      <rect x="2" y="5" width="2" height="2" fill="#63AA39" />
      <rect x="5" y="5" width="3" height="1" fill="#63AA39" />
      <rect x="9" y="5" width="2" height="2" fill="#63AA39" />
      <rect x="12" y="5" width="2" height="1" fill="#63AA39" />
      {/* Borde sutil */}
      <rect
        x="1"
        y="1"
        width="14"
        height="14"
        stroke="#3E2712"
        strokeOpacity="0.35"
        strokeWidth="0.6"
      />
    </svg>
  );
}

export function MinecraftCakeIcon({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Bizcochuelo */}
      <rect x="2" y="7" width="12" height="7" fill="#B97A45" />
      <rect x="2" y="12" width="12" height="2" fill="#915A2D" />
      {/* Glaseado blanco */}
      <rect x="2" y="5" width="12" height="3" fill="#FFFDF9" />
      <rect x="3" y="8" width="2" height="2" fill="#FFFDF9" />
      <rect x="7" y="8" width="2" height="1" fill="#FFFDF9" />
      <rect x="11" y="8" width="2" height="2" fill="#FFFDF9" />
      {/* Frutillas / cerezas rojas */}
      <rect x="4" y="4" width="2" height="2" fill="#EE6C4D" />
      <rect x="8" y="5" width="2" height="1" fill="#EE6C4D" />
      <rect x="11" y="4" width="2" height="2" fill="#EE6C4D" />
    </svg>
  );
}

export function StardewJunimoIcon({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Tallito / hojita */}
      <rect x="7" y="1" width="2" height="2" fill="#3D8B27" />
      <rect x="9" y="1" width="2" height="1" fill="#5DBB3C" />
      {/* Cuerpo Junimo manzanita */}
      <rect x="4" y="3" width="8" height="2" fill="#77D14E" />
      <rect x="3" y="5" width="10" height="6" fill="#63BA3D" />
      <rect x="4" y="5" width="8" height="4" fill="#77D14E" />
      <rect x="4" y="11" width="8" height="2" fill="#4FA32E" />
      {/* Bracitos */}
      <rect x="1" y="7" width="2" height="2" fill="#63BA3D" />
      <rect x="13" y="7" width="2" height="2" fill="#63BA3D" />
      {/* Patitas */}
      <rect x="5" y="13" width="2" height="2" fill="#4FA32E" />
      <rect x="9" y="13" width="2" height="2" fill="#4FA32E" />
      {/* Ojitos */}
      <rect x="5" y="7" width="2" height="2" fill="#1E2430" />
      <rect x="9" y="7" width="2" height="2" fill="#1E2430" />
    </svg>
  );
}
