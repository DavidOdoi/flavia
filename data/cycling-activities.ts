export const cyclingSource = {
  title: "2024 Adult Compendium of Physical Activities",
  version: 2024,
  url: "https://pacompendium.com/bicycling/",
  population: "Adults aged 19–59",
};

export const cyclingGroups = {
  road: "Outdoor cycling",
  commute: "Bicycle commuting",
  mountain: "Mountain biking",
  stationary: "Stationary bike",
  spin: "Spin or indoor interval cycling",
  virtual: "Interactive virtual cycling",
  electric: "Electric bicycle",
} as const;

export type CyclingGroup = keyof typeof cyclingGroups;
export type CyclingActivity = {
  code: string;
  group: CyclingGroup;
  label: string;
  met: number;
  speedMph?: { min: number; max: number; exclusive?: boolean };
  watts?: { min: number; max: number; exclusive?: boolean };
};

export const cyclingActivities: CyclingActivity[] = [
  { code: "01010", group: "road", label: "Leisure below 10 mph", met: 4, speedMph: { min: 0, max: 10, exclusive: true } },
  { code: "01011", group: "commute", label: "Commuting at a self-selected pace", met: 6.8 },
  { code: "01013", group: "road", label: "Dirt or farm road, moderate pace", met: 5.8 },
  { code: "01014", group: "road", label: "General cycling", met: 7 },
  { code: "01015", group: "road", label: "Self-selected easy pace", met: 4.3 },
  { code: "01016", group: "road", label: "Self-selected moderate pace", met: 7 },
  { code: "01017", group: "road", label: "Self-selected vigorous pace", met: 9 },
  { code: "01018", group: "road", label: "Leisure at 5.5 mph", met: 3.5, speedMph: { min: 5.5, max: 5.5 } },
  { code: "01019", group: "road", label: "Leisure at 9.4 mph", met: 5.8, speedMph: { min: 9.4, max: 9.4 } },
  { code: "01020", group: "road", label: "Cycling at 10–11.9 mph", met: 6.8, speedMph: { min: 10, max: 11.9 } },
  { code: "01030", group: "road", label: "Cycling at 12–13.9 mph", met: 8, speedMph: { min: 12, max: 13.9 } },
  { code: "01040", group: "road", label: "Cycling at 14–15.9 mph", met: 10, speedMph: { min: 14, max: 15.9 } },
  { code: "01050", group: "road", label: "Racing at 16–19 mph without drafting or above 19 mph with drafting", met: 12,
    speedMph: { min: 16, max: Infinity } },
  { code: "01060", group: "road", label: "Racing above 20 mph without drafting", met: 16.8,
    speedMph: { min: 20, max: Infinity, exclusive: true } },
  { code: "01009", group: "mountain", label: "General mountain biking", met: 8.5 },
  { code: "01003", group: "mountain", label: "Vigorous uphill mountain biking", met: 14 },
  { code: "01004", group: "mountain", label: "Competitive mountain bike racing", met: 16 },
  { code: "01200", group: "stationary", label: "General stationary cycling", met: 6.8 },
  { code: "01210", group: "stationary", label: "25–30 watts", met: 3.5, watts: { min: 25, max: 30 } },
  { code: "01214", group: "stationary", label: "50 watts", met: 4, watts: { min: 50, max: 50 } },
  { code: "01216", group: "stationary", label: "60 watts", met: 5, watts: { min: 60, max: 60 } },
  { code: "01218", group: "stationary", label: "70–80 watts", met: 5.8, watts: { min: 70, max: 80 } },
  { code: "01220", group: "stationary", label: "90–100 watts", met: 6, watts: { min: 90, max: 100 } },
  { code: "01224", group: "stationary", label: "101–125 watts", met: 6.8, watts: { min: 101, max: 125 } },
  { code: "01228", group: "stationary", label: "126–150 watts", met: 8, watts: { min: 126, max: 150 } },
  { code: "01232", group: "stationary", label: "151–199 watts", met: 10.3, watts: { min: 151, max: 199 } },
  { code: "01236", group: "stationary", label: "200–229 watts", met: 10.8, watts: { min: 200, max: 229 } },
  { code: "01240", group: "stationary", label: "230–250 watts", met: 12.5, watts: { min: 230, max: 250 } },
  { code: "01244", group: "stationary", label: "270–305 watts", met: 13.8, watts: { min: 270, max: 305 } },
  { code: "01248", group: "stationary", label: "Above 325 watts", met: 16.3, watts: { min: 325, max: Infinity, exclusive: true } },
  { code: "01270", group: "spin", label: "RPM or spin cycling class", met: 9 },
  { code: "01290", group: "virtual", label: "Interactive virtual cycling", met: 8.8 },
  { code: "01305", group: "spin", label: "Indoor high-intensity interval cycling", met: 8.8 },
  { code: "01080", group: "electric", label: "No motor assistance", met: 6.8 },
  { code: "01084", group: "electric", label: "Light motor assistance", met: 6 },
  { code: "01088", group: "electric", label: "High motor assistance", met: 4 },
];

export function stationaryActivity(watts: number) {
  return cyclingActivities.find((activity) => {
    const range = activity.watts;
    return range && (range.exclusive ? watts > range.min : watts >= range.min) && watts <= range.max;
  });
}

export function speedMatches(activity: CyclingActivity, mph: number) {
  const range = activity.speedMph;
  if (!range) return true;
  if (activity.code === "01010") return mph < range.max;
  if (range.exclusive) return mph > range.min;
  // Compare at the precision of the published speed bands.
  const speed = Math.round(mph * 10) / 10;
  return speed >= range.min && speed <= range.max;
}
