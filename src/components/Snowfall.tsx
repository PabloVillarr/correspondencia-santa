interface SnowflakeConfig {
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  desktopOnly?: boolean;
}

const SNOWFLAKES: SnowflakeConfig[] = [
  { left: "4%", size: 5, duration: "13s", delay: "-2s", opacity: 0.55 },
  { left: "11%", size: 4, duration: "16s", delay: "-9s", opacity: 0.45, desktopOnly: true },
  { left: "18%", size: 6, duration: "14s", delay: "-4s", opacity: 0.6 },
  { left: "26%", size: 4, duration: "18s", delay: "-11s", opacity: 0.4, desktopOnly: true },
  { left: "33%", size: 5, duration: "15s", delay: "-6s", opacity: 0.55 },
  { left: "41%", size: 7, duration: "12s", delay: "-1s", opacity: 0.5, desktopOnly: true },
  { left: "49%", size: 4, duration: "17s", delay: "-8s", opacity: 0.45 },
  { left: "57%", size: 6, duration: "14s", delay: "-3s", opacity: 0.6, desktopOnly: true },
  { left: "64%", size: 5, duration: "16s", delay: "-12s", opacity: 0.5 },
  { left: "72%", size: 4, duration: "13s", delay: "-5s", opacity: 0.45, desktopOnly: true },
  { left: "79%", size: 6, duration: "15s", delay: "-7s", opacity: 0.55 },
  { left: "86%", size: 5, duration: "18s", delay: "-10s", opacity: 0.45, desktopOnly: true },
  { left: "93%", size: 4, duration: "14s", delay: "-2s", opacity: 0.5 },
  { left: "97%", size: 5, duration: "16s", delay: "-13s", opacity: 0.4, desktopOnly: true },
];

export function Snowfall() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {SNOWFLAKES.map((flake, index) => (
        <span
          key={index}
          className={`snowflake ${flake.desktopOnly ? "hidden sm:block" : ""}`}
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      ))}
    </div>
  );
}
