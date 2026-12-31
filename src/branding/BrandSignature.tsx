import React from "react";
import { BrandConfig } from "./BrandConfig";

export function BrandSignature({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "brand-signature compact" : "brand-signature"}>
      <span>{BrandConfig.createdBy}</span>
      <img src={BrandConfig.paths.developerSignature} alt={`${BrandConfig.gameName}, created by ${BrandConfig.developer}`} />
    </div>
  );
}
