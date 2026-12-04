import { site } from "@/content/site";

/**
 * A drawn "how far is it" diagram: the practice in the middle, the towns patients come from
 * around it, each joined by a line and labelled with its drive time.
 *
 * It is a diagram, not a map - towns sit in roughly their real direction from Lucan Village
 * and further out the longer the drive, but nothing is to scale. The real, interactive map
 * is shown separately (PracticeMap). Pure SVG, no JavaScript and no network request.
 *
 * Reads site.driveTimes, so the figures here and anywhere else on the site cannot differ.
 */

/** Compass bearing from Lucan Village, in degrees clockwise from east (screen coordinates). */
const BEARINGS: Record<string, number> = {
  Palmerstown: 2,
  Clondalkin: 42,
  Adamstown: 98,
  Celbridge: 150,
  Leixlip: 196,
  Castleknock: 318,
};

const WIDTH = 580;
const HEIGHT = 400;
// Left of centre: the labels on the east side are the longest.
const CX = WIDTH / 2 - 16;
const CY = HEIGHT / 2 - 6;

export function ReachMap({ className }: { className?: string }) {
  const towns = site.driveTimes.map((item, index) => {
    // A town with no bearing listed is spread evenly round the circle so it still appears.
    const bearing = BEARINGS[item.area] ?? (360 / site.driveTimes.length) * index;
    const angle = (bearing * Math.PI) / 180;
    const radius = 78 + item.minutes * 8;
    const x = CX + Math.cos(angle) * radius;
    const y = CY + Math.sin(angle) * radius * 0.86;
    const label = `${item.area}  ${item.minutes} min`;
    const labelWidth = label.length * 6.5 + 20;
    // Labels sit outside the dot, away from the centre, so no line runs through them.
    const below = Math.abs(Math.cos(angle)) < 0.35;
    const right = Math.cos(angle) >= 0;
    const labelX = below ? x - labelWidth / 2 : right ? x + 12 : x - 12 - labelWidth;
    const labelY = below ? (Math.sin(angle) > 0 ? y + 12 : y - 38) : y - 13;
    // A gentle bend makes the lines read as routes rather than a pie chart.
    const bend = right ? 14 : -14;
    const midX = (CX + x) / 2 + Math.sin(angle) * bend;
    const midY = (CY + y) / 2 - Math.cos(angle) * bend;
    return { ...item, x, y, labelX, labelY, labelWidth, midX, midY };
  });

  const summary = `Approximate drive times to the practice: ${site.driveTimes
    .map((item) => `${item.area} ${item.minutes} minutes`)
    .join(", ")}.`;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={summary}
      className={className}
    >
      {/* Distance rings */}
      {[70, 125, 180].map((radius) => (
        <ellipse
          key={radius}
          cx={CX}
          cy={CY}
          rx={radius}
          ry={radius * 0.86}
          fill="none"
          stroke="var(--color-brand-300)"
          strokeOpacity="0.16"
          strokeDasharray="2 6"
        />
      ))}

      {/* Routes */}
      {towns.map((town) => (
        <path
          key={town.area}
          d={`M ${CX} ${CY} Q ${town.midX} ${town.midY} ${town.x} ${town.y}`}
          fill="none"
          stroke="var(--color-brand-200)"
          strokeOpacity="0.75"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ))}

      {/* Towns */}
      {towns.map((town) => (
        <g key={town.area}>
          <circle cx={town.x} cy={town.y} r="4.5" fill="var(--color-brand-900)" stroke="white" strokeWidth="2" />
          <rect
            x={town.labelX}
            y={town.labelY}
            width={town.labelWidth}
            height="26"
            rx="13"
            fill="var(--color-brand-800)"
            stroke="var(--color-brand-400)"
            strokeOpacity="0.55"
          />
          <text
            x={town.labelX + 11}
            y={town.labelY + 17.5}
            fontSize="12.5"
            fontWeight="600"
            fill="white"
          >
            {town.area}
            <tspan dx="7" fill="var(--color-gold-300)">
              {town.minutes} min
            </tspan>
          </text>
        </g>
      ))}

      {/* The practice */}
      <circle cx={CX} cy={CY} r="26" fill="white" fillOpacity="0.08" />
      <rect x={CX - 58} y={CY - 15} width="116" height="30" rx="15" fill="white" />
      <text
        x={CX}
        y={CY + 4.5}
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        fill="var(--color-brand-900)"
      >
        Lucan Dental
      </text>
    </svg>
  );
}
