import React, { useState } from "react";
import { kintsugiAudio } from "../../utils/kintsugiAudio";

interface KintsugiShardClusterProps {
  repairedCount: number;
  resolvedLabel: string;
}

/**
 * Tactile golden-repaired celadon porcelain shard artifact resting on the Obsidian Urushi lacquer.
 * Hovering or tapping gently shifts the 24K gold reflection and chimes a pentatonic porcelain note.
 */
export const KintsugiShardCluster: React.FC<KintsugiShardClusterProps> = ({
  repairedCount,
  resolvedLabel,
}) => {
  const [glint, setGlint] = useState(false);

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onMouseEnter={() => {
          setGlint(true);
          kintsugiAudio.playPorcelainTap(repairedCount);
        }}
        onMouseLeave={() => setGlint(false)}
        onClick={() => kintsugiAudio.playPorcelainTap(repairedCount + 2)}
        aria-label="Kintsugi Golden-Repaired Celadon Shards"
        className="group relative cursor-pointer focus:outline-none"
      >
        <svg
          viewBox="0 0 320 138"
          className={`h-28 w-64 drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)] transition-transform duration-500 sm:h-32 sm:w-72 ${
            glint ? "scale-[1.03]" : ""
          }`}
        >
          <defs>
            <linearGradient id="celadonBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d7e4dc" />
              <stop offset="52%" stopColor="#a7bfb5" />
              <stop offset="100%" stopColor="#779187" />
            </linearGradient>
            <linearGradient id="celadonDark" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c4d6cc" />
              <stop offset="100%" stopColor="#657e76" />
            </linearGradient>
            <linearGradient id="kintsugiGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a47422" />
              <stop offset="38%" stopColor="#f3cd6e" />
              <stop offset="56%" stopColor="#fff7d4" />
              <stop offset="82%" stopColor="#ce9838" />
              <stop offset="100%" stopColor="#895c18" />
            </linearGradient>
            <filter id="goldSoftGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Left Hero Mended Celadon Artifact */}
          <g transform="translate(36, 12)">
            {/* Ceramic base thickness shadow */}
            <polygon
              points="18,16 74,4 128,28 118,86 68,106 8,74"
              fill="#3c4b46"
              transform="translate(3, 5)"
            />
            {/* Sub-shards */}
            <polygon
              points="18,16 74,4 64,54 8,74"
              fill="url(#celadonBody)"
              stroke="#eef5f1"
              strokeOpacity="0.6"
              strokeWidth="0.8"
            />
            <polygon
              points="74,4 128,28 112,56 64,54"
              fill="url(#celadonDark)"
              stroke="#eef5f1"
              strokeOpacity="0.5"
              strokeWidth="0.8"
            />
            <polygon
              points="64,54 112,56 118,86 68,106 8,74"
              fill="url(#celadonBody)"
              stroke="#eef5f1"
              strokeOpacity="0.45"
              strokeWidth="0.8"
            />

            {/* Raised 24K Gold Lacquer Joinery Seams */}
            <path
              d="M 74 4 L 64 54 L 8 74 M 64 54 L 112 56 M 64 54 L 68 106"
              fill="none"
              stroke="url(#kintsugiGold)"
              strokeWidth="4.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter={glint ? "url(#goldSoftGlow)" : undefined}
            />
            <path
              d="M 74 4 L 64 54 L 8 74 M 64 54 L 112 56 M 64 54 L 68 106"
              fill="none"
              stroke="#fffbe8"
              strokeOpacity="0.72"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>

          {/* Upper-Right Satellite Repaired Shard */}
          <g transform="translate(182, 18)">
            <polygon
              points="12,12 58,2 82,36 46,66 6,46"
              fill="#374641"
              transform="translate(2.5, 4.5)"
            />
            <polygon
              points="12,12 58,2 44,36 6,46"
              fill="url(#celadonBody)"
              stroke="#eef5f1"
              strokeOpacity="0.5"
              strokeWidth="0.7"
            />
            <polygon
              points="58,2 82,36 46,66 44,36"
              fill="url(#celadonDark)"
              stroke="#eef5f1"
              strokeOpacity="0.45"
              strokeWidth="0.7"
            />
            <path
              d="M 58 2 L 44 36 L 6 46 M 44 36 L 46 66"
              fill="none"
              stroke="url(#kintsugiGold)"
              strokeWidth="3.6"
              strokeLinecap="round"
              filter={glint ? "url(#goldSoftGlow)" : undefined}
            />
          </g>

          {/* Lower-Right Small Accent Shard */}
          <g transform="translate(206, 86)">
            <polygon
              points="4,16 42,4 58,22 24,36"
              fill="#32403c"
              transform="translate(2, 3.5)"
            />
            <polygon
              points="4,16 42,4 58,22 24,36"
              fill="url(#celadonBody)"
              stroke="#eef5f1"
              strokeOpacity="0.45"
              strokeWidth="0.7"
            />
            <path
              d="M 22 10 L 34 31"
              fill="none"
              stroke="url(#kintsugiGold)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </button>

      <div className="mt-2 font-mono text-[11px] font-medium tracking-[0.2em] text-[#e6cf98]/90">
        {resolvedLabel}
      </div>
    </div>
  );
};
