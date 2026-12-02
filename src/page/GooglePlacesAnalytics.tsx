import { useState, useMemo, useEffect } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  LabelList,
  PieChart,
  Pie,
  ScatterChart,
  Scatter,
  ReferenceLine,
} from "recharts";
import {
  FiAward,
  FiBarChart2,
  FiCompass,
  FiCrosshair,
  FiInfo,
  FiNavigation,
  FiSearch,
  FiSliders,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";
import type { GooglePlaceItem } from "./GooglePlacesIntelligence";
import ModernSelect from "./GooglePlacesSelect";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

export interface AnalyzedPlace {
  key: string;
  name: string;
  addr: string;
  type: string;
  rating: number | null;
  reviews: number | null;
  hours: string;
  lat: number | null;
  lng: number | null;
  score: number | null;
  me?: boolean;
  source?: GooglePlaceItem;
}

interface GooglePlacesAnalyticsProps {
  places: GooglePlaceItem[];
  formatOpenStatus: (place?: GooglePlaceItem | null) => string;
  onInspectPlace?: (place: GooglePlaceItem) => void;
}

type AnalyticsTabKey =
  | "performance"
  | "benchmarking"
  // | "entry_plan"
  | "overview"
  | "reviews_rating"
  | "leaders";

const ANALYTICS_TABS: Array<{
  key: AnalyticsTabKey;
  label: string;
  newOnly?: boolean;
}> = [
    { key: "performance", label: "Competitor performance", newOnly: true },
    { key: "benchmarking", label: "Competitor benchmarking" },
    // { key: "entry_plan", label: "Size of the market & Your entry plan" },
    { key: "overview", label: "Market overview" },
    { key: "reviews_rating", label: "Review strength & Rating comparison" },
    { key: "leaders", label: "Market leaders" }
  ];

/* -------------------------------------------------------------------------- */
/*                              PALETTE & HELPERS                             */
/* -------------------------------------------------------------------------- */

const COLOR_BRAND = "#064a91";
const COLOR_BLUE = "#2563eb";
const COLOR_BLUE_LIGHT = "#60a5fa";
const COLOR_BLUE_SOFT = "#bfdbfe";
const COLOR_SLATE = "#94a3b8";
const COLOR_YOU = "#f97316";
const SHARE_SHADES = ["#064a91", "#1d4ed8", "#2563eb", "#60a5fa", "#93c5fd", "#e2e8f0"];

const shortLabel = (s: string, max = 26) =>
  s.length > max ? `${s.slice(0, max - 1)}…` : s;

const formatNum = (n: number | null | undefined) =>
  n == null || !Number.isFinite(n) ? "–" : Number(n).toLocaleString("en-IN");

const isLateHours = (hours: string) =>
  /24 hours|12\s*AM|\b[1-5](?::\d+)?\s*AM/i.test(hours || "");

const hoursRankScore = (hours: string) =>
  /24 hours/i.test(hours || "")
    ? 1
    : isLateHours(hours)
      ? 0.8
      : hours
        ? 0.4
        : 0.2;

const haversineKm = (aLat: number, aLng: number, bLat: number, bLng: number) => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const h =
    Math.sin(toRad(bLat - aLat) / 2) ** 2 +
    Math.cos(toRad(aLat)) *
    Math.cos(toRad(bLat)) *
    Math.sin(toRad(bLng - aLng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

const quantile = (arr: number[], q: number) => {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
};

const brandRoot = (name: string) => name.split(/ - | \(| \| | @ /)[0].trim();

function findQuietestArea(pool: AnalyzedPlace[]) {
  const withCoords = pool.filter((d) => d.lat != null && d.lng != null);
  if (withCoords.length < 5) return null;

  const lats = withCoords.map((d) => d.lat as number);
  const lngs = withCoords.map((d) => d.lng as number);
  const a0 = Math.min(...lats);
  const a1 = Math.max(...lats);
  const o0 = Math.min(...lngs);
  const o1 = Math.max(...lngs);

  const countNear = (a: number, b: number) =>
    withCoords.filter(
      (d) => haversineKm(a, b, d.lat as number, d.lng as number) <= 1.5,
    ).length;

  let best: { n: number; name: string } | null = null;
  let maxCount = 0;

  for (let i = 0; i <= 8; i++) {
    for (let j = 0; j <= 8; j++) {
      const a = a0 + ((a1 - a0) * i) / 8;
      const b = o0 + ((o1 - o0) * j) / 8;
      const n = countNear(a, b);
      maxCount = Math.max(maxCount, n);
      const nearest = withCoords
        .map((d) => ({
          d,
          dist: haversineKm(a, b, d.lat as number, d.lng as number),
        }))
        .sort((x, y) => x.dist - y.dist)[0];

      if (nearest && nearest.dist <= 2.5 && (!best || n < best.n)) {
        best = {
          n,
          name: shortLabel((nearest.d.addr || nearest.d.name).split(",")[0], 30),
        };
      }
    }
  }

  return best ? { ...best, max: maxCount } : null;
}

/* -------------------------------------------------------------------------- */
/*                           RECHARTS CUSTOM TOOLTIP                          */
/* -------------------------------------------------------------------------- */

function ChartTooltipCard({
  active,
  title,
  lines,
}: {
  active?: boolean;
  title?: string;
  lines: Array<{ label: string; value: string; color?: string }>;
}) {
  if (!active || lines.length === 0) return null;
  return (
    <div className="gpi-chart-tooltip">
      {title && <div className="gpi-chart-tooltip-title">{title}</div>}
      {lines.map((line, idx) => (
        <div key={idx} className="gpi-chart-tooltip-row">
          <span className="gpi-chart-tooltip-label">
            {line.color && (
              <span
                className="gpi-chart-tooltip-dot"
                style={{ backgroundColor: line.color }}
              />
            )}
            {line.label}
          </span>
          <strong className="gpi-chart-tooltip-val">{line.value}</strong>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                             MAIN COMPONENT                                 */
/* -------------------------------------------------------------------------- */

export default function GooglePlacesAnalytics({
  places,
  formatOpenStatus,
  onInspectPlace,
}: GooglePlacesAnalyticsProps) {
  const [mode, setMode] = useState<"new" | "have">("new");
  const [selectedBusinessKey, setSelectedBusinessKey] = useState<string>("0");
  const [customName, setCustomName] = useState("My business");
  const [customRating, setCustomRating] = useState("4.0");
  const [customReviews, setCustomReviews] = useState("100");
  const [customLat, setCustomLat] = useState("");
  const [customLng, setCustomLng] = useState("");

  const [perfMetric, setPerfMetric] = useState<"rating" | "reviews" | "score">("rating");
  const [benchAIdx, setBenchAIdx] = useState<number>(0);
  const [benchBIdx, setBenchBIdx] = useState<number>(1);
  const [hoveredMapKey, setHoveredMapKey] = useState<string | null>(null);
  const [activeIntelTab, setActiveIntelTab] = useState<AnalyticsTabKey>("performance");

  const visibleTabs = useMemo(
    () => ANALYTICS_TABS.filter((tab) => !(tab.newOnly && mode !== "new")),
    [mode],
  );

  const effectiveIntelTab: AnalyticsTabKey =
    activeIntelTab === "performance" && mode !== "new" ? "overview" : activeIntelTab;

  // Reset selected business & seed centroid lat/lng when extracted dataset changes
  useEffect(() => {
    setSelectedBusinessKey("0");
    const withCoords = places.filter(
      (p) =>
        p.gps_coordinates?.latitude != null &&
        p.gps_coordinates?.longitude != null,
    );
    if (withCoords.length > 0) {
      const avgLat =
        withCoords.reduce((s, p) => s + (p.gps_coordinates?.latitude ?? 0), 0) /
        withCoords.length;
      const avgLng =
        withCoords.reduce((s, p) => s + (p.gps_coordinates?.longitude ?? 0), 0) /
        withCoords.length;
      setCustomLat(avgLat.toFixed(4));
      setCustomLng(avgLng.toFixed(4));
    } else {
      setCustomLat("");
      setCustomLng("");
    }
  }, [places]);

  // Build normalized analysis pool including "YOU" if mode === "have"
  const { pool, meItem, marketAvg } = useMemo(() => {
    const base: AnalyzedPlace[] = places.map((p, idx) => ({
      key: p.place_id || `place-${idx}`,
      name: p.title || `Business #${idx + 1}`,
      addr: p.address || "",
      type: p.type || "",
      rating: p.rating != null && Number.isFinite(p.rating) ? p.rating : null,
      reviews: p.reviews != null && Number.isFinite(p.reviews) ? p.reviews : null,
      hours: formatOpenStatus(p),
      lat: p.gps_coordinates?.latitude ?? null,
      lng: p.gps_coordinates?.longitude ?? null,
      score: null,
      source: p,
    }));

    let me: AnalyzedPlace | null = null;
    if (mode === "have" && base.length > 0) {
      if (selectedBusinessKey === "custom") {
        const parsedR = parseFloat(customRating);
        const parsedV = parseInt(customReviews, 10);
        const parsedLat = customLat.trim() === "" ? null : parseFloat(customLat);
        const parsedLng = customLng.trim() === "" ? null : parseFloat(customLng);
        me = {
          key: "__custom_me__",
          name: customName.trim() || "My business",
          addr: "",
          type: "",
          rating: Number.isFinite(parsedR) ? Math.min(5, Math.max(0, parsedR)) : null,
          reviews: Number.isFinite(parsedV) ? Math.max(0, parsedV) : 0,
          hours: "",
          lat: parsedLat !== null && Number.isFinite(parsedLat) ? parsedLat : null,
          lng: parsedLng !== null && Number.isFinite(parsedLng) ? parsedLng : null,
          score: null,
          me: true,
        };
        base.push(me);
      } else {
        const idx = parseInt(selectedBusinessKey, 10);
        const target = base[Number.isFinite(idx) && base[idx] ? idx : 0];
        if (target) {
          target.me = true;
          me = target;
        }
      }
    }

    const rated = base.filter((d) => d.rating != null);
    const avg = rated.length
      ? rated.reduce((s, d) => s + (d.rating as number), 0) / rated.length
      : 4.0;

    for (const item of base) {
      if (item.rating != null && item.reviews != null) {
        item.score =
          (item.reviews / (item.reviews + 100)) * item.rating +
          (100 / (item.reviews + 100)) * avg;
      } else {
        item.score = null;
      }
    }

    return { pool: base, meItem: me, marketAvg: avg };
  }, [
    places,
    formatOpenStatus,
    mode,
    selectedBusinessKey,
    customName,
    customRating,
    customReviews,
    customLat,
    customLng,
  ]);

  const competitors = useMemo(() => pool.filter((d) => !d.me), [pool]);
  const ratedCompetitors = useMemo(
    () => competitors.filter((d) => d.rating != null),
    [competitors],
  );

  // Sync benchmark default selections cleanly when competitors change
  useEffect(() => {
    if (competitors.length === 0) return;
    const byScore = [...competitors].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
    const bestIdx = competitors.indexOf(byScore[0]);
    const secondIdx = competitors.indexOf(byScore[1] || byScore[0]);
    setBenchAIdx(bestIdx >= 0 ? bestIdx : 0);
    setBenchBIdx(secondIdx >= 0 ? secondIdx : 0);
  }, [competitors]);

  // Early guard if not enough data to render intelligence
  if (places.length === 0) {
    return (
      <div className="gpi-card gpi-analytics-empty">
        <FiSearch size={28} />
        <h3>No Businesses Match the Active Filters</h3>
        <p>Adjust or clear your active filters to view market intelligence and charts.</p>
      </div>
    );
  }

  // Personal & Entry Check derivations
  const medianReviews = quantile(
    ratedCompetitors.map((d) => d.reviews || 0),
    0.5,
  );
  const totalCompReviews = ratedCompetitors.reduce((s, d) => s + (d.reviews || 0), 0);
  const bestRating = ratedCompetitors.length
    ? Math.max(...ratedCompetitors.map((d) => d.rating as number))
    : null;
  const lateCount = competitors.filter((d) => isLateHours(d.hours)).length;

  const personalData = (() => {
    if (mode === "have" && meItem) {
      const rankedPool = pool.filter((d) => d.score != null);
      const sortedPool = [...rankedPool].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
      const rank = rankedPool.includes(meItem) ? sortedPool.indexOf(meItem) + 1 : null;
      const ratingDelta = meItem.rating != null ? meItem.rating - marketAvg : null;
      const nearbyCount =
        meItem.lat != null && meItem.lng != null
          ? competitors.filter(
            (d) =>
              d.lat != null &&
              d.lng != null &&
              haversineKm(meItem.lat!, meItem.lng!, d.lat, d.lng) <= 2,
          ).length
          : null;

      let summary = "Add a rating to see how you compare against the market.";
      if (ratingDelta != null) {
        const ratingPart =
          ratingDelta >= 0
            ? `You’re rated ${ratingDelta.toFixed(2)} above the market average`
            : `You’re rated ${(-ratingDelta).toFixed(2)} below the market average`;
        const reviewPart =
          (meItem.reviews ?? 0) >= medianReviews
            ? " and have more reviews than the typical competitor."
            : ` but have fewer reviews than the typical competitor (${formatNum(medianReviews)}).`;
        summary = ratingPart + reviewPart;
      }

      return {
        type: "have" as const,
        me: meItem,
        rank,
        poolLength: rankedPool.length,
        nearbyCount,
        summary,
      };
    }

    const compCount = competitors.length;
    const ratedCount = Math.max(ratedCompetitors.length, 1);
    const q3Rating = quantile(
      ratedCompetitors.map((d) => d.rating as number),
      0.75,
    );
    const strongCount = ratedCompetitors.filter(
      (d) => (d.rating ?? 0) >= marketAvg && (d.reviews ?? 0) >= medianReviews,
    ).length;
    const top3Share = totalCompReviews
      ? ratedCompetitors
        .map((d) => d.reviews || 0)
        .sort((a, b) => b - a)
        .slice(0, 3)
        .reduce((a, b) => a + b, 0) / totalCompReviews
      : 0;
    const diff = Math.max(
      0,
      Math.min(
        1,
        0.5 * (strongCount / ratedCount) +
        0.3 * top3Share +
        0.2 * Math.max(0, Math.min(1, (marketAvg - 3.5) / 1.5)),
      ),
    );
    const level =
      diff < 0.33
        ? "Easier to enter"
        : diff < 0.55
          ? "Moderately competitive"
          : "Tough to enter";
    const maxReviews = ratedCompetitors.length
      ? Math.max(...ratedCompetitors.map((d) => d.reviews || 0))
      : 0;
    const hasHours = competitors.some((d) => Boolean(d.hours));
    const quietSpot = findQuietestArea(pool);

    const plan: string[] = [];
    if (ratedCompetitors.length > 0) {
      plan.push(
        `Aim for a rating of ${(Math.ceil(q3Rating * 10) / 10).toFixed(1)} or higher to sit in the top quarter. Market average is ${marketAvg.toFixed(2)}.`,
      );
      plan.push(
        `Build toward ${formatNum(medianReviews)} reviews to match the typical competitor. The leader has ${formatNum(maxReviews)}.`,
      );
    }
    if (hasHours) {
      plan.push(
        `${lateCount} of ${compCount} competitors stay open late${lateCount < compCount / 2 ? ", so late hours could set you apart." : ", so late hours are expected here."}`,
      );
    }
    if (quietSpot) {
      plan.push(
        `Consider the area near ${quietSpot.name}, with only ${quietSpot.n} rival${quietSpot.n === 1 ? "" : "s"} within 1.5 km (busiest spots have ${quietSpot.max}).`,
      );
    }

    return {
      type: "new" as const,
      diff,
      level,
      strongCount,
      ratedCount: ratedCompetitors.length,
      top3SharePct: Math.round(top3Share * 100),
      compCount,
      plan,
    };
  })();

  // Chart 1: Rating Distribution
  const ratingBins = [
    {
      name: "Well above avg",
      count: ratedCompetitors.filter((d) => (d.rating as number) >= marketAvg + 0.3).length,
      fill: COLOR_BRAND,
    },
    {
      name: "Above avg",
      count: ratedCompetitors.filter(
        (d) => (d.rating as number) >= marketAvg && (d.rating as number) < marketAvg + 0.3,
      ).length,
      fill: COLOR_BLUE_LIGHT,
    },
    {
      name: "Slightly below",
      count: ratedCompetitors.filter(
        (d) => (d.rating as number) < marketAvg && (d.rating as number) >= marketAvg - 0.3,
      ).length,
      fill: COLOR_BLUE_SOFT,
    },
    {
      name: "Well below avg",
      count: ratedCompetitors.filter((d) => (d.rating as number) < marketAvg - 0.3).length,
      fill: COLOR_SLATE,
    },
  ];

  // Chart 2: Spatial Scatter Map
  const geoPoints = pool.filter((d) => d.lat != null && d.lng != null);
  const geoRanked = [...geoPoints].sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
  const topGeoKeys = new Set(geoRanked.slice(0, 9).map((d) => d.key));
  const scatterData = [...geoPoints]
    .sort((a, b) => {
      if (a.key === hoveredMapKey) return 1;
      if (b.key === hoveredMapKey) return -1;
      if (a.me) return 1;
      if (b.me) return -1;
      const aTop = topGeoKeys.has(a.key) ? 1 : 0;
      const bTop = topGeoKeys.has(b.key) ? 1 : 0;
      return aTop - bTop;
    })
    .map((d) => {
      const rankIdx = geoRanked.indexOf(d);
      return {
        key: d.key,
        x: d.lng as number,
        y: d.lat as number,
        name: d.name,
        addr: d.addr,
        rating: d.rating,
        reviews: d.reviews,
        rankIdx,
        isMe: Boolean(d.me),
        isHovered: d.key === hoveredMapKey,
        aboveAvg: d.rating != null && d.rating >= marketAvg,
        source: d.source,
      };
    });
  const hoveredGeoItem = hoveredMapKey
    ? geoPoints.find((d) => d.key === hoveredMapKey) ?? null
    : null;

  // Chart 3: Competitor Performance
  const perfEligible = pool.filter((d) => d[perfMetric] != null && d.rating != null);
  const perfSorted = [...perfEligible].sort(
    (a, b) => ((b[perfMetric] as number) || 0) - ((a[perfMetric] as number) || 0),
  );
  const perfTop = perfSorted.slice(0, 10);
  if (meItem && perfEligible.includes(meItem) && !perfTop.includes(meItem)) {
    perfTop.push(meItem);
  }
  const perfValues = perfEligible.map((d) => d[perfMetric] as number);
  const perfMin =
    perfMetric === "reviews" || perfValues.length === 0
      ? 0
      : Math.max(0, Math.floor(Math.min(...perfValues) * 2 - 0.5) / 2);
  const perfMax = perfValues.length ? Math.max(...perfValues) : 5;
  const perfData = perfTop.map((d) => ({
    label: shortLabel(d.name, 26),
    fullName: d.name,
    val: d[perfMetric] as number,
    displayVal:
      perfMetric === "reviews"
        ? formatNum(d[perfMetric])
        : (d[perfMetric] as number).toFixed(2),
    isMe: Boolean(d.me),
  }));

  // Chart 4: Review Strength Share Donut
  const compsWithReviews = competitors
    .filter((d) => (d.reviews || 0) > 0)
    .sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
  const top5Share = compsWithReviews.slice(0, 5);
  const restReviews =
    totalCompReviews - top5Share.reduce((s, d) => s + (d.reviews || 0), 0);
  const reviewShareData = [
    ...top5Share.map((d, idx) => ({
      name: shortLabel(d.name, 26),
      fullName: d.name,
      value: d.reviews || 0,
      pct: totalCompReviews ? Math.round(((d.reviews || 0) / totalCompReviews) * 100) : 0,
      fill: SHARE_SHADES[idx],
    })),
    ...(restReviews > 0
      ? [
        {
          name: "All others",
          fullName: "All other competitors",
          value: restReviews,
          pct: totalCompReviews ? Math.round((restReviews / totalCompReviews) * 100) : 0,
          fill: SHARE_SHADES[5],
        },
      ]
      : []),
  ];

  // Chart 5: Rating Comparison (Diverging around market average)
  const divergingRows = [...pool.filter((d) => d.rating != null)]
    .sort((a, b) => (b.rating as number) - (a.rating as number))
    .slice(0, 18)
    .map((d) => ({
      label: shortLabel(d.name, 22),
      fullName: d.name,
      delta: Number(((d.rating as number) - marketAvg).toFixed(2)),
      rating: d.rating as number,
      isMe: Boolean(d.me),
    }));

  // Leaders
  const topLeaders = [...pool.filter((d) => d.score != null)]
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .slice(0, 3);

  // Opportunities Cards
  const opportunities: Array<{ tag: string; title: string; desc: string }> = [];
  if (ratedCompetitors.length > 0) {
    const N = ratedCompetitors.length;
    const weakThreshold = Math.round((marketAvg - 0.2) * 10) / 10;
    const weakList = ratedCompetitors.filter((d) => (d.rating as number) < weakThreshold);
    const unprovenList = ratedCompetitors.filter(
      (d) => (d.rating as number) >= marketAvg + 0.3 && (d.reviews || 0) < 50,
    );
    const fewReviewsCount = ratedCompetitors.filter((d) => (d.reviews || 0) < 100).length;
    const top1Share = totalCompReviews
      ? Math.max(...ratedCompetitors.map((d) => d.reviews || 0)) / totalCompReviews
      : 0;

    if (weakList.length > 0) {
      opportunities.push({
        tag: "Quality gap",
        title: `${weakList.length} competitor${weakList.length === 1 ? " is" : "s are"} rated below ${weakThreshold}`,
        desc: `Customers of ${shortLabel(weakList.slice(0, 2).map((d) => d.name).join(" and "), 60)} are less satisfied than average. Read their lowest reviews to see what to do better.`,
      });
    }
    if (unprovenList.length > 0) {
      opportunities.push({
        tag: "Unproven rivals",
        title: `${unprovenList.length} high rating${unprovenList.length === 1 ? "" : "s"} backed by few reviews`,
        desc: "These look strong but haven’t been tested at scale. A steady flow of good reviews could overtake them.",
      });
    }
    if (fewReviewsCount / N > 0.25) {
      opportunities.push({
        tag: "Review gap",
        title: `${Math.round((fewReviewsCount / N) * 100)}% of competitors have under 100 reviews`,
        desc: "Reviews are scarce in this market. Asking happy customers to review you early helps you stand out.",
      });
    }
    if (competitors.some((d) => Boolean(d.hours))) {
      opportunities.push({
        tag: lateCount < N / 2 ? "Hours gap" : "Hours expected",
        title:
          lateCount < N / 2
            ? `Only ${lateCount} of ${competitors.length} stay open late`
            : `${lateCount} of ${competitors.length} stay open late`,
        desc:
          lateCount < N / 2
            ? "Evening and late-night customers have fewer choices. Longer hours could win them."
            : "Late hours are common, so they’re expected here rather than a way to stand out.",
      });
    }
    const brandMap: Record<string, number> = {};
    competitors.forEach((d) => {
      const b = brandRoot(d.name);
      if (b) brandMap[b] = (brandMap[b] || 0) + 1;
    });
    const topChain = Object.entries(brandMap).sort((a, b) => b[1] - a[1])[0];
    if (topChain && topChain[1] >= 3) {
      opportunities.push({
        tag: "Chain presence",
        title: `${topChain[0]} has ${topChain[1]} outlets`,
        desc: `One brand runs ${Math.round((topChain[1] / competitors.length) * 100)}% of listings. Independents can compete on personality and local feel.`,
      });
    }
    opportunities.push({
      tag: top1Share > 0.3 ? "Dominant leader" : "Open field",
      title:
        top1Share > 0.3
          ? `One business holds ${Math.round(top1Share * 100)}% of reviews`
          : `No business holds more than ${Math.round(top1Share * 100)}% of reviews`,
      desc:
        top1Share > 0.3
          ? "Customers have one obvious choice. Offer a clearly different alternative."
          : "Attention is spread out, so no single name has locked up the market.",
    });
    const quietSpot = findQuietestArea(pool);
    if (quietSpot) {
      opportunities.push({
        tag: "Quieter area",
        title: `Near ${quietSpot.name}`,
        desc: `Only ${quietSpot.n} rival${quietSpot.n === 1 ? "" : "s"} within 1.5 km, compared with ${quietSpot.max} in the busiest spots. Check footfall before choosing a site.`,
      });
    }
  }

  if (mode === "have" && meItem && meItem.rating != null) {
    const above = [...pool.filter((d) => d.score != null)]
      .sort((a, b) => (a.score ?? 0) - (b.score ?? 0))
      .find((d) => (d.score ?? 0) > (meItem.score ?? 0) && d !== meItem);

    if (meItem.rating < marketAvg) {
      opportunities.unshift({
        tag: "Your rating",
        title: `${(marketAvg - meItem.rating).toFixed(2)} below the market average`,
        desc: "Fixing the most common complaint in your recent reviews is the quickest way to close the gap.",
      });
    }
    if ((meItem.reviews ?? 0) < medianReviews) {
      opportunities.unshift({
        tag: "Visibility",
        title: `You have ${formatNum(meItem.reviews)} reviews, rivals typically ${formatNum(medianReviews)}`,
        desc: "More reviews would make your rating more trusted and help you show up higher.",
      });
    }
    if (above) {
      opportunities.unshift({
        tag: "Your next target",
        title: `Overtake ${shortLabel(above.name, 34)}`,
        desc:
          `It leads you by ${((above.score ?? 0) - (meItem.score ?? 0)).toFixed(2)} overall score. ` +
          ((above.reviews || 0) > (meItem.reviews || 0)
            ? `It has ${formatNum((above.reviews || 0) - (meItem.reviews || 0))} more reviews than you.`
            : "Your reviews are already higher, so improving your rating is the faster route."),
      });
    }
  }

  // Benchmarking comparison A vs B (or A vs YOU)
  const compA = competitors[benchAIdx] ?? competitors[0];
  const compB =
    mode === "have" && meItem
      ? meItem
      : competitors[benchBIdx] ?? competitors[1] ?? competitors[0];

  const benchMetrics =
    compA && compB
      ? [
        {
          label: "Rating",
          valA: compA.rating,
          valB: compB.rating,
          fmt: (v: number | null) => (v == null ? "–" : `${v.toFixed(1)} ★`),
          max: 5,
          isHours: false,
        },
        {
          label: "Reviews",
          valA: compA.reviews,
          valB: compB.reviews,
          fmt: (v: number | null) => formatNum(v),
          max: Math.max(compA.reviews || 0, compB.reviews || 0, 1),
          isHours: false,
        },
        {
          label: "Overall score",
          valA: compA.score,
          valB: compB.score,
          fmt: (v: number | null) => (v == null ? "–" : v.toFixed(2)),
          max: 5,
          isHours: false,
        },
        {
          label: "Open hours",
          valA: hoursRankScore(compA.hours),
          valB: hoursRankScore(compB.hours),
          fmt: () => "",
          max: 1,
          isHours: true,
        },
      ]
      : [];

  let winsA = 0;
  let winsB = 0;
  benchMetrics.forEach((m) => {
    if (m.valA != null && m.valB != null && m.valA !== m.valB) {
      if (m.valA > m.valB) winsA++;
      else winsB++;
    }
  });

  const displayBenchName = (item: AnalyzedPlace) =>
    item.me ? "You" : shortLabel(item.name, 28);

  return (
    <div className="gpi-analytics-root">
      {/* Status Banner */}
      <div className={`gpi-intel-banner ${mode === "have" ? "is-have" : ""}`}>
        <FiInfo className="gpi-intel-banner-icon" />
        <span>
          {mode === "have"
            ? "Your business is switched on and highlighted in orange. Everyone else is a competitor."
            : `Showing market intelligence across all ${competitors.length} extracted competitors.`}
        </span>
      </div>

      {/* Step 2: Situation Selector */}
      <section className="gpi-intel-section">
        <div className="gpi-intel-section-head">
          <h2 className="gpi-intel-h2">Which describes you?</h2>
          <p className="gpi-intel-why">
            Switch between exploring the market as a newcomer or benchmarking your own business against extracted competitors.
          </p>
        </div>

        <div className="gpi-situation-grid">
          <button
            type="button"
            className={`gpi-situation-card ${mode === "new" ? "active" : ""}`}
            aria-pressed={mode === "new"}
            onClick={() => setMode("new")}
          >
            <span className="gpi-situation-title">
              <FiCompass /> I’m new to business
            </span>
            <span className="gpi-situation-desc">
              See market entry difficulty, quality bars, and where openings exist.
            </span>
          </button>

          <button
            type="button"
            className={`gpi-situation-card ${mode === "have" ? "active" : ""}`}
            aria-pressed={mode === "have"}
            onClick={() => setMode("have")}
          >
            <span className="gpi-situation-title">
              <FiCrosshair /> I already have a business
            </span>
            <span className="gpi-situation-desc">
              Highlight your listing (or enter custom stats) and compare directly with rivals.
            </span>
          </button>
        </div>

        {mode === "have" && (
          <div className="gpi-have-controls">
            <div className="gpi-have-field">
              <label htmlFor="gpi-my-biz">MY BUSINESS</label>
              <ModernSelect
                id="gpi-my-biz"
                value={selectedBusinessKey}
                onChange={setSelectedBusinessKey}
                ariaLabel="Select your business"
                icon={<FiCrosshair />}
                searchable
                options={[
                  ...places.map((p, idx) => ({
                    value: String(idx),
                    label: p.title,
                    badge: p.rating != null ? `${p.rating.toFixed(1)} ★` : undefined,
                  })),
                  {
                    value: "custom",
                    label: "+ My business isn’t listed",
                    badge: "Custom",
                  },
                ]}
              />
            </div>

            {selectedBusinessKey === "custom" && (
              <div className="gpi-custom-grid">
                <div className="gpi-have-field">
                  <label htmlFor="gpi-cust-name">BUSINESS NAME</label>
                  <input
                    id="gpi-cust-name"
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="gpi-plain-input"
                  />
                </div>
                <div className="gpi-have-field">
                  <label htmlFor="gpi-cust-rating">MY RATING (0–5)</label>
                  <input
                    id="gpi-cust-rating"
                    type="number"
                    min={0}
                    max={5}
                    step={0.1}
                    value={customRating}
                    onChange={(e) => setCustomRating(e.target.value)}
                    className="gpi-plain-input"
                  />
                </div>
                <div className="gpi-have-field">
                  <label htmlFor="gpi-cust-reviews">MY REVIEW COUNT</label>
                  <input
                    id="gpi-cust-reviews"
                    type="number"
                    min={0}
                    value={customReviews}
                    onChange={(e) => setCustomReviews(e.target.value)}
                    className="gpi-plain-input"
                  />
                </div>
                <div className="gpi-have-field">
                  <label htmlFor="gpi-cust-lat">LATITUDE (OPTIONAL)</label>
                  <input
                    id="gpi-cust-lat"
                    type="number"
                    step="any"
                    value={customLat}
                    onChange={(e) => setCustomLat(e.target.value)}
                    className="gpi-plain-input"
                  />
                </div>
                <div className="gpi-have-field">
                  <label htmlFor="gpi-cust-lng">LONGITUDE (OPTIONAL)</label>
                  <input
                    id="gpi-cust-lng"
                    type="number"
                    step="any"
                    value={customLng}
                    onChange={(e) => setCustomLng(e.target.value)}
                    className="gpi-plain-input"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Personal Check (shown in "I already have a business" mode) */}
      {personalData.type === "have" && (
        <section className="gpi-intel-section">
          <div className="gpi-intel-section-head">
            <h2 className="gpi-intel-h2">Your business: {personalData.me.name}</h2>
            <p className="gpi-intel-why">{personalData.summary}</p>
          </div>
          <div className="gpi-kpi-grid">
            <div className="gpi-kpi-card me">
              <b>
                {personalData.rank
                  ? `#${personalData.rank} of ${personalData.poolLength}`
                  : "–"}
              </b>
              <span>overall reputation rank</span>
            </div>
            <div className="gpi-kpi-card me">
              <b>{personalData.me.rating ?? "–"}</b>
              <span>your rating (market {marketAvg.toFixed(2)})</span>
            </div>
            <div className="gpi-kpi-card me">
              <b>{formatNum(personalData.me.reviews)}</b>
              <span>your reviews (typical rival {formatNum(medianReviews)})</span>
            </div>
            <div className="gpi-kpi-card me">
              <b>{personalData.nearbyCount == null ? "–" : personalData.nearbyCount}</b>
              <span>competitors within 2 km</span>
            </div>
          </div>
        </section>
      )}

      {/* Horizontal Section Tabs */}
      <div className="gpi-intel-tabs-bar">
        <div className="gpi-intel-tabs" role="tablist" aria-label="Market intelligence sections">
          {visibleTabs.map((tab) => {
            const isActive = effectiveIntelTab === tab.key;
            const tabIcon =
              // tab.key === 
              // "entry_plan" ? (
              //   <FiCheckCircle />
              // ) 
              tab.key === "overview" ? (
                <FiCompass />
              ) : tab.key === "performance" ? (
                <FiBarChart2 />
              ) : tab.key === "reviews_rating" ? (
                <FiSliders />
              ) : tab.key === "leaders" ? (
                <FiAward />
              ) : (
                <FiUsers />
              );
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIntelTab(tab.key)}
                className={`gpi-intel-tab-btn ${isActive ? "active" : ""}`}
              >
                {tabIcon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 0: Size of the market & Your entry plan */}
      {/* {effectiveIntelTab === "entry_plan" && personalData.type === "new" && (
        <section className="gpi-intel-section" role="tabpanel">
          <div className="gpi-intel-section-head">
            <h2 className="gpi-intel-h2">Size of the market &amp; Your entry plan</h2>
            <p className="gpi-intel-why">
              Key market capacity metrics alongside concrete actions to position a new business competitively.
            </p>
          </div>

          <div className="gpi-two-col gpi-entry-split">
            <div className="gpi-entry-stats-col">
              <div className="gpi-card">
                <h3 className="gpi-subcard-title">Size of the market</h3>
                <div className="gpi-kpi-card">
                  <b>{personalData.compCount}</b>
                  <span>competitors, {formatNum(totalCompReviews)} reviews total</span>
                </div>
              </div>
              <div className="gpi-card">
                <h3 className="gpi-subcard-title">The quality bar</h3>
                <div className="gpi-kpi-card">
                  <b>{marketAvg.toFixed(2)}</b>
                  <span>
                    average rating · Best: {bestRating != null ? bestRating.toFixed(1) : "–"}
                  </span>
                </div>
              </div>
              <div className="gpi-card">
                <h3 className="gpi-subcard-title">Who dominates</h3>
                <div className="gpi-kpi-card">
                  <b>{personalData.top3SharePct}%</b>
                  <span>of reviews belong to top 3 businesses</span>
                </div>
              </div>
            </div>

            {personalData.plan.length > 0 && (
              <div className="gpi-card gpi-entry-plan-card">
                <h3 className="gpi-subcard-title">Your entry plan</h3>
                <ul className="gpi-entry-plan">
                  {personalData.plan.map((item, idx) => (
                    <li key={idx}>
                      <FiCheckCircle className="gpi-entry-plan-icon" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )} */}

      {/* Tab 1: Market Overview */}
      {effectiveIntelTab === "overview" && (
        <section className="gpi-intel-section" role="tabpanel">
          <div className="gpi-intel-section-head">
            <h2 className="gpi-intel-h2">Market overview</h2>
            <p className="gpi-intel-why">
              Snapshot of extracted competitors, ratings, total customer reviews, and late-night availability.
            </p>
          </div>

          <div className="gpi-kpi-grid">
            <div className="gpi-kpi-card">
              <b>{competitors.length}</b>
              <span>competitors</span>
            </div>
            <div className="gpi-kpi-card">
              <b>{marketAvg.toFixed(2)}</b>
              <span>average rating</span>
            </div>
            <div className="gpi-kpi-card">
              <b>{formatNum(totalCompReviews)}</b>
              <span>total reviews</span>
            </div>
            <div className="gpi-kpi-card">
              <b>{bestRating != null ? bestRating.toFixed(1) : "–"}</b>
              <span>best rating</span>
            </div>
            <div className="gpi-kpi-card">
              <b>{lateCount}</b>
              <span>open past midnight / 24h</span>
            </div>
          </div>

          {/* Charts Row 1: Rating Distribution + Competitor Spatial Map */}
          <div className="gpi-two-col" style={{ marginTop: 16 }}>
            <div className="gpi-card">
              <div className="gpi-chart-card-head">
                <h3>How competitors are rated</h3>
                <span className="gpi-chart-pill">vs avg {marketAvg.toFixed(2)} ★</span>
              </div>
              <div className="gpi-rechart-box" style={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={ratingBins}
                    layout="vertical"
                    margin={{ top: 6, right: 32, left: 6, bottom: 6 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--gpi-line)" />
                    <XAxis type="number" hide allowDecimals={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={116}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "var(--gpi-ink)", fontWeight: 600 }}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(6, 74, 145, 0.06)" }}
                      content={({ active, payload }) => {
                        const item = payload?.[0]?.payload;
                        return (
                          <ChartTooltipCard
                            active={active}
                            title={item?.name}
                            lines={[
                              {
                                label: "Businesses",
                                value: String(item?.count ?? 0),
                                color: item?.fill,
                              },
                            ]}
                          />
                        );
                      }}
                    />
                    <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={24}>
                      {ratingBins.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                      <LabelList
                        dataKey="count"
                        position="right"
                        style={{ fill: "var(--gpi-ink)", fontSize: 12, fontWeight: 700 }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="gpi-muted-note">
                Grouped relative to the market average of {marketAvg.toFixed(2)} stars.
              </p>
            </div>

            {geoPoints.length >= 2 && (
              <div className="gpi-card gpi-map-overview-card">
                <div className="gpi-chart-card-head">
                  <div className="gpi-map-head-title">
                    <h3>Map of competitors</h3>
                    <span className="gpi-map-sub">
                      Spatial distribution by GPS coordinates &amp; review rank
                    </span>
                  </div>
                  <span className="gpi-chart-pill">
                    <FiNavigation size={11} /> {geoPoints.length} pins
                  </span>
                </div>

                <div className="gpi-spatial-split">
                  <div className="gpi-spatial-canvas-col">
                    <div className="gpi-spatial-chart-wrap">
                      <span className="gpi-compass-badge">N ↑</span>
                      <ResponsiveContainer width="100%" height={272}>
                        <ScatterChart margin={{ top: 18, right: 18, bottom: 18, left: 10 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" />
                          <XAxis
                            type="number"
                            dataKey="x"
                            domain={["dataMin - 0.005", "dataMax + 0.005"]}
                            hide
                          />
                          <YAxis
                            type="number"
                            dataKey="y"
                            domain={["dataMin - 0.005", "dataMax + 0.005"]}
                            hide
                          />
                          <Tooltip
                            cursor={{ strokeDasharray: "3 3", stroke: COLOR_BRAND }}
                            content={({ active, payload }) => {
                              const pt = payload?.[0]?.payload;
                              if (!pt) return null;
                              return (
                                <ChartTooltipCard
                                  active={active}
                                  title={pt.name}
                                  lines={[
                                    {
                                      label: "Rating",
                                      value: pt.rating != null ? `${pt.rating.toFixed(1)} ★` : "No rating",
                                      color: pt.isMe ? COLOR_YOU : pt.aboveAvg ? COLOR_BRAND : COLOR_BLUE_LIGHT,
                                    },
                                    {
                                      label: "Reviews",
                                      value: formatNum(pt.reviews),
                                    },
                                  ]}
                                />
                              );
                            }}
                          />
                          <Scatter
                            data={scatterData}
                            shape={(props: any) => {
                              const { cx, cy, payload } = props;
                              if (cx == null || cy == null) return <g />;
                              const fill = payload.isMe
                                ? COLOR_YOU
                                : payload.aboveAvg
                                  ? COLOR_BRAND
                                  : COLOR_BLUE_LIGHT;
                              const isTop = payload.rankIdx >= 0 && payload.rankIdx < 9;
                              const baseRadius = payload.isMe ? 12 : isTop ? 10 : 5.5;
                              const radius = payload.isHovered ? baseRadius + 2 : baseRadius;
                              return (
                                <g
                                  style={{ cursor: payload.source && onInspectPlace ? "pointer" : "default" }}
                                  onMouseEnter={() => setHoveredMapKey(payload.key)}
                                  onMouseLeave={() => setHoveredMapKey(null)}
                                  onClick={() => {
                                    if (payload.source && onInspectPlace) {
                                      onInspectPlace(payload.source);
                                    }
                                  }}
                                >
                                  {payload.isHovered && (
                                    <circle
                                      cx={cx}
                                      cy={cy}
                                      r={radius + 5}
                                      fill={fill}
                                      fillOpacity={0.22}
                                    />
                                  )}
                                  <circle
                                    cx={cx}
                                    cy={cy}
                                    r={radius}
                                    fill={fill}
                                    fillOpacity={payload.isMe || isTop || payload.isHovered ? 1 : 0.72}
                                    stroke="#ffffff"
                                    strokeWidth={payload.isHovered ? 2.5 : 1.75}
                                  />
                                  {payload.isMe ? (
                                    <text
                                      x={cx}
                                      y={cy + 3}
                                      textAnchor="middle"
                                      fill="#ffffff"
                                      fontSize={8}
                                      fontWeight={800}
                                    >
                                      YOU
                                    </text>
                                  ) : isTop ? (
                                    <text
                                      x={cx}
                                      y={cy + 3.5}
                                      textAnchor="middle"
                                      fill="#ffffff"
                                      fontSize={9.5}
                                      fontWeight={700}
                                    >
                                      {payload.rankIdx + 1}
                                    </text>
                                  ) : null}
                                </g>
                              );
                            }}
                          />
                        </ScatterChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="gpi-spatial-footer">
                      <div className="gpi-spatial-legend">
                        <span>
                          <i style={{ backgroundColor: COLOR_BRAND }} /> Above avg
                        </span>
                        <span>
                          <i style={{ backgroundColor: COLOR_BLUE_LIGHT }} /> Below avg
                        </span>
                        {meItem && (
                          <span>
                            <i style={{ backgroundColor: COLOR_YOU }} /> You
                          </span>
                        )}
                      </div>
                      {hoveredGeoItem ? (
                        <div className="gpi-spatial-hover-readout">
                          <strong>{shortLabel(hoveredGeoItem.name, 26)}</strong>
                          <span>
                            {hoveredGeoItem.rating != null ? `${hoveredGeoItem.rating.toFixed(1)} ★` : "–"} ·{" "}
                            {formatNum(hoveredGeoItem.reviews)} rev
                          </span>
                        </div>
                      ) : (
                        <span className="gpi-spatial-hint">Hover or click pin to inspect</span>
                      )}
                    </div>
                  </div>

                  <div className="gpi-spatial-list-col">
                    <div className="gpi-spatial-list-title">Top reviewed</div>
                    <ul className="gpi-map-legend-list">
                      {geoRanked.slice(0, 9).map((d, idx) => (
                        <li
                          key={d.key}
                          className={`gpi-map-rank-item ${d.me ? "is-me" : ""} ${hoveredMapKey === d.key ? "is-hovered" : ""} ${d.source && onInspectPlace ? "clickable" : ""}`}
                          onMouseEnter={() => setHoveredMapKey(d.key)}
                          onMouseLeave={() => setHoveredMapKey(null)}
                          onClick={() => {
                            if (d.source && onInspectPlace) onInspectPlace(d.source);
                          }}
                        >
                          <b
                            style={{
                              backgroundColor: d.me
                                ? COLOR_YOU
                                : d.rating != null && d.rating >= marketAvg
                                  ? COLOR_BRAND
                                  : COLOR_BLUE,
                            }}
                          >
                            {idx + 1}
                          </b>
                          <span className="gpi-map-rank-name" title={d.name}>
                            {d.name}
                          </span>
                          {d.me && <span className="gpi-pill-me">you</span>}
                          <span className="gpi-map-rank-meta">
                            {d.rating != null ? `${d.rating.toFixed(1)}★` : "–"}
                          </span>
                        </li>
                      ))}
                      {meItem &&
                        meItem.lat != null &&
                        meItem.lng != null &&
                        !topGeoKeys.has(meItem.key) && (
                          <li
                            className="gpi-map-rank-item is-me"
                            onMouseEnter={() => setHoveredMapKey(meItem.key)}
                            onMouseLeave={() => setHoveredMapKey(null)}
                          >
                            <b style={{ backgroundColor: COLOR_YOU }}>★</b>
                            <span className="gpi-map-rank-name" title={meItem.name}>
                              {meItem.name}
                            </span>
                            <span className="gpi-pill-me">you</span>
                            <span className="gpi-map-rank-meta">
                              {meItem.rating != null ? `${meItem.rating.toFixed(1)}★` : "–"}
                            </span>
                          </li>
                        )}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Tab 2: Competitor Performance Bar Chart */}
      {effectiveIntelTab === "performance" && (
        <section className="gpi-intel-section" role="tabpanel">
          <div className="gpi-intel-section-head">
            <h2 className="gpi-intel-h2">Competitor performance</h2>
            <p className="gpi-intel-why">
              Compare top performers across customer rating, total review volume, or Bayesian overall score.
            </p>
          </div>

          <div className="gpi-card">
            <div className="gpi-perf-toolbar">
              <div className="gpi-seg" role="group" aria-label="Performance measure">
                <button
                  type="button"
                  aria-pressed={perfMetric === "rating"}
                  onClick={() => setPerfMetric("rating")}
                >
                  Rating
                </button>
                <button
                  type="button"
                  aria-pressed={perfMetric === "reviews"}
                  onClick={() => setPerfMetric("reviews")}
                >
                  Reviews
                </button>
                <button
                  type="button"
                  aria-pressed={perfMetric === "score"}
                  onClick={() => setPerfMetric("score")}
                >
                  Overall score
                </button>
              </div>
            </div>

            <div className="gpi-rechart-box" style={{ height: Math.max(240, perfData.length * 34 + 24) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={perfData}
                  layout="vertical"
                  margin={{ top: 8, right: 54, left: 8, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--gpi-line)" />
                  <XAxis
                    type="number"
                    domain={[perfMin, perfMax]}
                    hide
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={185}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "var(--gpi-ink)", fontWeight: 500 }}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(6, 74, 145, 0.06)" }}
                    content={({ active, payload }) => {
                      const item = payload?.[0]?.payload;
                      return (
                        <ChartTooltipCard
                          active={active}
                          title={item?.fullName}
                          lines={[
                            {
                              label:
                                perfMetric === "rating"
                                  ? "Rating"
                                  : perfMetric === "reviews"
                                    ? "Reviews"
                                    : "Overall score",
                              value: String(item?.displayVal ?? "–"),
                              color: item?.isMe ? COLOR_YOU : COLOR_BRAND,
                            },
                          ]}
                        />
                      );
                    }}
                  />
                  <Bar dataKey="val" radius={[0, 7, 7, 0]} barSize={20}>
                    {perfData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.isMe ? COLOR_YOU : COLOR_BRAND} />
                    ))}
                    <LabelList
                      dataKey="displayVal"
                      position="right"
                      style={{ fill: "var(--gpi-ink)", fontSize: 12, fontWeight: 700 }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="gpi-muted-note">
              Showing top {Math.min(10, perfEligible.length)} businesses{meItem ? " plus your business" : ""}.
              {perfMetric !== "reviews" ? ` Scale starts at ${perfMin.toFixed(1)} to highlight differences clearly.` : ""}
            </p>
          </div>
        </section>
      )}

      {/* Tab 3: Review Strength & Rating Comparison */}
      {effectiveIntelTab === "reviews_rating" && (
        <section className="gpi-intel-section" role="tabpanel">
          <div className="gpi-intel-section-head">
            <h2 className="gpi-intel-h2">Review strength &amp; Rating comparison</h2>
            <p className="gpi-intel-why">
              See how customer review volume is distributed across top competitors and how each business compares against the market average rating.
            </p>
          </div>

          <div className="gpi-two-col">
            <div className="gpi-card">
              <div className="gpi-chart-card-head">
                <h3>Review strength</h3>
                <span className="gpi-chart-pill">Share of {formatNum(totalCompReviews)} reviews</span>
              </div>

              {reviewShareData.length > 0 ? (
                <div className="gpi-share-layout">
                  <div className="gpi-share-donut-wrap">
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie
                          data={reviewShareData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={56}
                          outerRadius={86}
                          paddingAngle={3}
                          stroke="none"
                        >
                          {reviewShareData.map((entry, idx) => (
                            <Cell key={idx} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip
                          content={({ active, payload }) => {
                            const item = payload?.[0]?.payload;
                            return (
                              <ChartTooltipCard
                                active={active}
                                title={item?.fullName}
                                lines={[
                                  {
                                    label: "Reviews",
                                    value: `${formatNum(item?.value)} (${item?.pct}%)`,
                                    color: item?.fill,
                                  },
                                ]}
                              />
                            );
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="gpi-donut-center">
                      <strong>{formatNum(totalCompReviews)}</strong>
                      <span>reviews</span>
                    </div>
                  </div>

                  <ul className="gpi-share-legend">
                    {reviewShareData.map((entry, idx) => (
                      <li key={idx}>
                        <span className="gpi-share-left">
                          <i style={{ backgroundColor: entry.fill }} />
                          <span>{entry.name}</span>
                        </span>
                        <strong>{entry.pct}%</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="gpi-muted-note">No review volume data returned in this extract.</p>
              )}
              <p className="gpi-muted-note">
                The more one business dominates total reviews, the harder it is for newcomers to get noticed.
              </p>
            </div>

            <div className="gpi-card">
              <div className="gpi-chart-card-head">
                <h3>Rating comparison</h3>
                <span className="gpi-chart-pill">Market avg {marketAvg.toFixed(2)}</span>
              </div>

              <div className="gpi-rechart-box" style={{ height: Math.max(260, divergingRows.length * 24 + 32) }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={divergingRows}
                    layout="vertical"
                    margin={{ top: 6, right: 24, left: 6, bottom: 6 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--gpi-line)" />
                    <XAxis type="number" hide domain={["dataMin - 0.15", "dataMax + 0.15"]} />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={150}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11.5, fill: "var(--gpi-ink)" }}
                    />
                    <ReferenceLine x={0} stroke="#64748b" strokeDasharray="4 3" />
                    <Tooltip
                      cursor={{ fill: "rgba(6, 74, 145, 0.06)" }}
                      content={({ active, payload }) => {
                        const item = payload?.[0]?.payload;
                        if (!item) return null;
                        return (
                          <ChartTooltipCard
                            active={active}
                            title={item.fullName}
                            lines={[
                              {
                                label: "Rating",
                                value: `${item.rating.toFixed(1)} ★`,
                                color: item.isMe
                                  ? COLOR_YOU
                                  : item.delta >= 0
                                    ? COLOR_BRAND
                                    : COLOR_SLATE,
                              },
                              {
                                label: "Vs market avg",
                                value: `${item.delta >= 0 ? "+" : ""}${item.delta.toFixed(2)}`,
                              },
                            ]}
                          />
                        );
                      }}
                    />
                    <Bar dataKey="delta" radius={[4, 4, 4, 4]} barSize={13}>
                      {divergingRows.map((entry, idx) => (
                        <Cell
                          key={idx}
                          fill={
                            entry.isMe
                              ? COLOR_YOU
                              : entry.delta >= 0
                                ? COLOR_BRAND
                                : COLOR_SLATE
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="gpi-diverging-legend">
                <span>
                  <i style={{ backgroundColor: COLOR_BRAND }} /> Above average
                </span>
                <span>
                  <i style={{ backgroundColor: COLOR_SLATE }} /> Below average
                </span>
                {meItem && (
                  <span>
                    <i style={{ backgroundColor: COLOR_YOU }} /> You
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tab 4: Market Leaders */}
      {effectiveIntelTab === "leaders" && (
        <section className="gpi-intel-section" role="tabpanel">
          <div className="gpi-intel-section-head">
            <h2 className="gpi-intel-h2">Market leaders</h2>
            <p className="gpi-intel-why">
              The strongest reputations based on both star rating and review volume behind it.
            </p>
          </div>

          {topLeaders.length > 0 ? (
            <div className="gpi-card">
              {topLeaders.map((leader, idx) => (
                <div key={leader.key} className="gpi-leader-row">
                  <span className="gpi-leader-rank">{idx + 1}</span>
                  <div className="gpi-leader-info">
                    <div className="gpi-leader-name">
                      <FiAward className="gpi-leader-award" />
                      <strong>{leader.name}</strong>
                      {leader.me && <span className="gpi-pill-me">you</span>}
                    </div>
                    <span className="gpi-muted-note">
                      {leader.rating} stars from {formatNum(leader.reviews)} reviews · overall score{" "}
                      {leader.score?.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="gpi-card gpi-analytics-empty">
              <FiAward size={26} />
              <h3>No Market Leaders Available</h3>
              <p>No rated businesses with review volume were found for the active filters.</p>
            </div>
          )}
        </section>
      )}

      {/* Tab 5: Competitor Benchmarking */}
      {effectiveIntelTab === "benchmarking" && (
        <section className="gpi-intel-section" role="tabpanel">
          <div className="gpi-intel-section-head">
            <h2 className="gpi-intel-h2">Competitor benchmarking</h2>
            <p className="gpi-intel-why">
              {mode === "have"
                ? "Choose a competitor to compare measure by measure against your business."
                : "Choose any two competitors to see, measure by measure, who is ahead."}
            </p>
          </div>

          {compA && compB ? (
            <div className="gpi-card">
              <div className="gpi-bench-selectors">
                <div className="gpi-bench-field">
                  <label htmlFor="gpi-bench-a">
                    <FiUsers /> Competitor
                  </label>
                  <ModernSelect
                    id="gpi-bench-a"
                    value={String(benchAIdx)}
                    onChange={(val) => setBenchAIdx(Number(val))}
                    ariaLabel="Select primary competitor"
                    searchable
                    options={competitors.map((d, idx) => ({
                      value: String(idx),
                      label: d.name,
                      badge: d.rating != null ? `${d.rating.toFixed(1)} ★` : undefined,
                    }))}
                  />
                </div>

                {mode !== "have" && (
                  <div className="gpi-bench-field">
                    <label htmlFor="gpi-bench-b">
                      <FiBarChart2 /> Compared with
                    </label>
                    <ModernSelect
                      id="gpi-bench-b"
                      value={String(benchBIdx)}
                      onChange={(val) => setBenchBIdx(Number(val))}
                      ariaLabel="Select comparison competitor"
                      searchable
                      options={competitors.map((d, idx) => ({
                        value: String(idx),
                        label: d.name,
                        badge: d.rating != null ? `${d.rating.toFixed(1)} ★` : undefined,
                      }))}
                    />
                  </div>
                )}
              </div>

              <p className="gpi-bench-summary">
                <strong>
                  {displayBenchName(compA)}{" "}
                  {winsA > winsB ? "leads" : winsA < winsB ? "trails" : "ties"}{" "}
                  {displayBenchName(compB)} on {winsA} of 4 measures
                  {winsB > 0 ? `, while ${displayBenchName(compB)} is ahead on ${winsB}` : ""}.
                  {compA.reviews != null && compB.reviews != null
                    ? ` Review gap: ${formatNum(Math.abs(compA.reviews - compB.reviews))} in favour of ${displayBenchName(compA.reviews >= compB.reviews ? compA : compB)}.`
                    : ""}
                </strong>
              </p>

              <div className="gpi-bench-legend">
                <span>
                  <i style={{ backgroundColor: COLOR_BRAND }} /> {compA.name}
                </span>
                <span>
                  <i style={{ backgroundColor: compB.me ? COLOR_YOU : COLOR_BLUE_LIGHT }} />{" "}
                  {compB.name}
                  {compB.me ? " (you)" : ""}
                </span>
              </div>

              <div className="gpi-bench-rows">
                {benchMetrics.map((m) => {
                  const winA = m.valA != null && m.valB != null && m.valA > m.valB;
                  const winB = m.valA != null && m.valB != null && m.valB > m.valA;
                  const widthPct = (val: number | null) =>
                    val == null ? 0 : Math.max(4, Math.min(100, (val / m.max) * 100));

                  return (
                    <div key={m.label} className="gpi-bench-row">
                      <div className="gpi-bench-metric-label">{m.label}</div>
                      <div className="gpi-bench-bars">
                        <div className="gpi-bench-bar-line">
                          <div className="gpi-bench-bar-track">
                            <div
                              className="gpi-bench-bar-fill"
                              style={{
                                width: `${widthPct(m.valA)}%`,
                                backgroundColor: COLOR_BRAND,
                              }}
                            />
                          </div>
                          <span className="gpi-bench-bar-val">
                            {m.isHours ? compA.hours || "unknown" : m.fmt(m.valA)}
                            {winA && <span className="gpi-win-pill">ahead</span>}
                          </span>
                        </div>

                        <div className="gpi-bench-bar-line">
                          <div className="gpi-bench-bar-track">
                            <div
                              className="gpi-bench-bar-fill"
                              style={{
                                width: `${widthPct(m.valB)}%`,
                                backgroundColor: compB.me ? COLOR_YOU : COLOR_BLUE_LIGHT,
                              }}
                            />
                          </div>
                          <span className="gpi-bench-bar-val">
                            {m.isHours ? compB.hours || "unknown" : m.fmt(m.valB)}
                            {winB && <span className="gpi-win-pill">ahead</span>}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="gpi-card gpi-analytics-empty">
              <FiUsers size={26} />
              <h3>Not Enough Competitors to Benchmark</h3>
              <p>Clear filters or search another area to compare two competitors side by side.</p>
            </div>
          )}
        </section>
      )}

      {/* Market Opportunities */}
      {opportunities.length > 0 && (
        <section className="gpi-intel-section">
          <div className="gpi-intel-section-head">
            <h2 className="gpi-intel-h2">Market opportunities</h2>
            <p className="gpi-intel-why">
              {mode === "have"
                ? "Generated from live API data, starting with what matters most for your business."
                : "Generated from live API data. Each card highlights a gap or opening in this market."}
            </p>
          </div>

          <div className="gpi-opp-grid">
            {opportunities.map((opp, idx) => (
              <div key={idx} className="gpi-card gpi-opp-card">
                <div className="gpi-opp-tag">
                  <FiTrendingUp /> {opp.tag}
                </div>
                <h3>{opp.title}</h3>
                <p>{opp.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* How to read this report */}
      <section className="gpi-intel-section">
        <div className="gpi-intel-section-head">
          <h2 className="gpi-intel-h2">How to read this report</h2>
        </div>
        <div className="gpi-card">
          <dl className="gpi-glossary">
            <dt>Rating</dt>
            <dd>The average star score customers gave on Google Maps, out of 5.</dd>
            <dt>Reviews</dt>
            <dd>
              How many customers rated the business. More reviews make a rating more trustworthy and signal stronger footfall.
            </dd>
            <dt>Overall score</dt>
            <dd>
              Rating adjusted for review count. A 4.9 from 10 reviews counts for less than a 4.5 from 3,000 so tiny samples don’t skew rankings.
            </dd>
            <dt>Market average</dt>
            <dd>The average star rating across all rated competitors in the current search results.</dd>
            <dt>Open late</dt>
            <dd>
              Competitors that stay open past midnight or 24 hours, based on hours returned at extraction time.
            </dd>
            <dt>A note on the numbers</dt>
            <dd>
              These are public Google Maps ratings and listings, not direct sales or footfall. Use them to spot strengths and gaps before visiting top rivals.
            </dd>
          </dl>
        </div>
      </section>
    </div>
  );
}
