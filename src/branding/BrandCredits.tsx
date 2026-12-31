import React from "react";
import { BrandConfig } from "./BrandConfig";
import { BrandLogo } from "./BrandLogo";

export function BrandCredits({ onClose }: { onClose: () => void }) {
  const credits = [
    ["Original Game Concept", "257digital"],
    ["Game Development", "257digital"],
    ["World Design", "MYTHUBUS"],
    ["Visual Identity", "257digital"],
    ["Narrative Universe", "MYTHUBUS"]
  ];
  return (
    <div className="overlay-screen credits-screen">
      <button className="back-button" onClick={onClose}>BACK</button>
      <BrandLogo />
      <h2>Created by 257digital</h2>
      <div className="credits-list">
        {credits.map(([role, value]) => (
          <div key={role}><span>{role}</span><strong>{value}</strong></div>
        ))}
      </div>
      <p>{BrandConfig.copyright}</p>
    </div>
  );
}
