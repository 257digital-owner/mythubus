import React, { useEffect, useState } from "react";
import { BrandConfig } from "./BrandConfig";
import { BrandLogo } from "./BrandLogo";
import { BrandSignature } from "./BrandSignature";

const tips = [
  "Investigate every terminal. Testimony and records rarely agree.",
  "Every dimension changes how power is used.",
  "Mercy and betrayal leave permanent consequences.",
  "The Hollow Child is easy to miss.",
  "Black holes react to dimensional energy."
];

export function BrandLoadingScreen({ dimension = "The Threshold", progress = 100 }: { dimension?: string; progress?: number }) {
  const [tip, setTip] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setTip((value) => (value + 1) % tips.length), 2600);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="loading-screen">
      <div className="loading-sigil" />
      <BrandLogo compact />
      <div className="loading-copy">
        <span>CURRENT DIMENSION</span>
        <strong>{dimension}</strong>
      </div>
      <div className="loading-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <span style={{ width: `${progress}%` }} />
      </div>
      <p className="loading-tip">{tips[tip]}</p>
      <BrandSignature compact />
      <small>{BrandConfig.copyright}</small>
    </div>
  );
}
