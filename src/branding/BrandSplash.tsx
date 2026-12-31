import React from "react";
import { BrandConfig } from "./BrandConfig";
import { BrandLogo } from "./BrandLogo";
import { BrandSignature } from "./BrandSignature";

export function BrandSplash({ onEnter }: { onEnter: () => void }) {
  return (
    <button className="brand-splash" onClick={onEnter} aria-label="Enter MYTHUBUS">
      <BrandLogo />
      <p>{BrandConfig.subtitle}</p>
      <BrandSignature />
    </button>
  );
}
