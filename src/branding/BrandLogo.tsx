import React from "react";
import { BrandConfig } from "./BrandConfig";

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <img
      className={compact ? "brand-logo compact" : "brand-logo"}
      src={BrandConfig.paths.mythubusLogo}
      alt={BrandConfig.gameName}
    />
  );
}
