import type { TowerChassisId } from "../../game/types";

const ink = "#091715";
const steel = "#49665d";
const edge = "#a9beb0";
const light = "#fffadf";

const mechanism = (id: TowerChassisId) => {
  switch (id) {
    case "flash_chamber":
      return (
        <g transform="rotate(-12 19 20)">
          <path d="M19 16H44V22H19Z" fill="currentColor" />
          <path d="M28 19H43" stroke={light} />
          <path d="M12 11H31V16H12ZM39 14H46V24H39Z" fill={steel} />
          <path d="M14 12H30M40 15H45" stroke={edge} />
          <circle cx="16" cy="20" r="11" fill="currentColor" />
          <circle cx="16" cy="20" r="7" fill={ink} stroke={steel} />
          <circle cx="16" cy="20" r="4" fill="currentColor" />
          <path d="M9 15L12 12M14 19H17M44 17V21" stroke={light} />
        </g>
      );
    case "caustic_jet":
      return (
        <g>
          <path d="M14 8H26L38 16V23L26 31H14Z" fill={steel} />
          <path d="M15 14H28L45 19L28 25H15Z" fill="currentColor" />
          <path d="M22 19H37" stroke={light} />
          <path d="M25 11V28M30 13V26" stroke={ink} strokeWidth="3" />
          {[12, 26].map((y) => (
            <g key={y}>
              <circle cx="14" cy={y} r="8" fill="currentColor" />
              <circle cx="14" cy={y} r="5" fill={ink} />
              <circle cx="14" cy={y} r="2.5" fill={light} stroke="currentColor" />
            </g>
          ))}
        </g>
      );
    case "carbon_burner":
      return (
        <g>
          <path d="M8 8H26L35 14V24L26 30H8L4 25V13Z" fill={steel} />
          <path d="M8 9H25L30 12H6Z" fill={edge} stroke="none" />
          <path d="M7 13H28V26H7Z" fill={ink} />
          <path d="M13 14L10 25M19 14L16 25M25 14L22 25" stroke="currentColor" strokeWidth="4" />
          <path d="M29 14L42 8V30L29 24Z" fill="currentColor" />
          <path d="M38 10H43V28H38Z" fill={steel} />
          <path d="M42 14V24M31 17L36 15" stroke={light} />
        </g>
      );
    case "quench_coil":
      return (
        <g>
          <path d="M11 19H37L30 7H18Z" fill={steel} />
          <ellipse cx="24" cy="8" rx="6" ry="4" fill="currentColor" />
          <path d="M21 7H26" stroke={light} />
          {[25, 18, 11].map((y) => (
            <g key={y} transform={`translate(0 ${y})`}>
              <path d="M7 0Q24 7 41 0V5Q24 14 7 5Z" fill="currentColor" />
              <path d="M10 4L17 6" stroke={light} />
            </g>
          ))}
        </g>
      );
    case "carbonyl_marker":
      return (
        <g>
          <path d="M12 31L4 21V7L13 3L10 17L18 24H30L38 17L35 3L44 7V21L36 31Z" fill={steel} />
          <path d="M6 15V9L10 7M42 15V9L38 7" stroke="currentColor" strokeWidth="3" />
          <path d="M24 2L36 17L24 32L12 17Z" stroke="currentColor" fill={ink} />
          <path d="M24 6L32 17L24 28L16 17Z" fill="currentColor" />
          <path d="M24 10L28 17L23 22Z" stroke="none" fill={light} />
        </g>
      );
    default:
      return null;
  }
};

export const DeviceIcon = ({ chassisId, color }: { chassisId: TowerChassisId; color: string }) => {
  const head = mechanism(chassisId);
  if (!head) return null;
  return (
    <svg
      aria-hidden="true"
      className="device-icon"
      width="48"
      height="42"
      viewBox="0 0 48 42"
      color={color}
      stroke={ink}
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <path d="M7 38V34L15 30V19H30V30L38 34V38Z" fill={steel} />
      <path d="M8 35H37" stroke={edge} />
      <path d="M16 38H29" stroke="currentColor" />
      {head}
    </svg>
  );
};
