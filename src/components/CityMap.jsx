import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Maximize2,
  Layers,
  AlertCircle,
  MapPin,
  X,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  CANDIDATE_STATIONS,
  CITY_BOUNDS,
  CITY_CENTER,
  DEFAULT_ZOOM,
  DEMAND_POINTS,
  ZONE_MAP,
} from '../data/urbanEvData.js';
import { formatCurrency, formatNumber } from '../utils/formatters.js';

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function createStationIcon({ id, variant, isFocused }) {
  const ringScale = isFocused ? 'transform: scale(1.18);' : '';
  if (variant === 'optimized' || variant === 'both') {
    const outerRing =
      variant === 'both'
        ? 'box-shadow:0 0 0 3px #1677FF, 0 6px 14px rgba(22,184,166,0.45);'
        : 'box-shadow:0 0 0 3px rgba(22,184,166,0.22), 0 6px 14px rgba(16,28,53,0.28);';
    return L.divIcon({
      className: 'custom-div-icon',
      iconSize: [42, 42],
      iconAnchor: [21, 21],
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;${ringScale}transition:transform 180ms cubic-bezier(0.22,1,0.36,1);">
          <div style="width:29px;height:29px;border-radius:9999px;background:#16B8A6;border:2.5px solid #ffffff;${outerRing}display:flex;align-items:center;justify-content:center;color:#ffffff;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
            </svg>
          </div>
          <span style="margin-top:2px;padding:0 5px;border-radius:5px;background:#101C35;color:#ffffff;font-family:'Space Grotesk',sans-serif;font-variant-numeric:tabular-nums;font-size:10px;font-weight:600;line-height:14px;box-shadow:0 2px 6px rgba(16,28,53,0.3);">${escapeHtml(
            id
          )}</span>
        </div>
      `,
    });
  }

  if (variant === 'baseline') {
    return L.divIcon({
      className: 'custom-div-icon',
      iconSize: [36, 36],
      iconAnchor: [18, 18],
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;${ringScale}transition:transform 160ms ease;">
          <div style="width:25px;height:25px;border-radius:9999px;background:#101C35;border:2px solid #1677FF;box-shadow:0 4px 10px rgba(16,28,53,0.35);display:flex;align-items:center;justify-content:center;color:#ffffff;font-family:'Space Grotesk',sans-serif;font-size:10px;font-weight:600;">
            B
          </div>
          <span style="margin-top:2px;padding:0 4px;border-radius:5px;background:#101C35;color:#e2e8f0;font-family:'Space Grotesk',sans-serif;font-variant-numeric:tabular-nums;font-size:9.5px;font-weight:600;line-height:13px;">${escapeHtml(
            id
          )}</span>
        </div>
      `,
    });
  }

  return L.divIcon({
    className: 'custom-div-icon',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;${ringScale}transition:transform 160ms ease;">
        <div style="width:18px;height:18px;border-radius:9999px;background:rgba(255,255,255,0.92);border:2px dashed #64748b;box-shadow:0 2px 6px rgba(16,28,53,0.18);display:flex;align-items:center;justify-content:center;">
          <div style="width:5px;height:5px;border-radius:9999px;background:#64748b;"></div>
        </div>
        <span style="margin-top:1px;padding:0 4px;border-radius:4px;background:rgba(255,255,255,0.9);color:#101C35;border:1px solid rgba(16,28,53,0.14);font-family:'Space Grotesk',sans-serif;font-variant-numeric:tabular-nums;font-size:9px;font-weight:600;line-height:12px;">${escapeHtml(
          id
        )}</span>
      </div>
    `,
  });
}

export default function CityMap({
  result,
  viewMode,
  isDark,
  focusedStationId,
  onSelectStation,
  onApplyMinBudget,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layersRef = useRef({
    fallbackGrid: null,
    radii: null,
    assignments: null,
    demands: null,
    stations: null,
  });

  const [showRadii, setShowRadii] = useState(true);
  const [showAssignments, setShowAssignments] = useState(true);
  const [showDemandPoints, setShowDemandPoints] = useState(true);
  const [tileOffline, setTileOffline] = useState(false);
  const [inspectedItem, setInspectedItem] = useState(null);

  const activeEval = viewMode === 'baseline' ? result.baseline : result.optimized;
  const optimizedSet = useMemo(
    () => new Set(result.optimized.selectedIds),
    [result.optimized.selectedIds]
  );
  const baselineSet = useMemo(
    () => new Set(result.baseline.selectedIds),
    [result.baseline.selectedIds]
  );

  const candidateById = useMemo(
    () => new Map(CANDIDATE_STATIONS.map((c) => [c.id, c])),
    []
  );
  const demandById = useMemo(() => new Map(DEMAND_POINTS.map((d) => [d.id, d])), []);

  const assignmentByDemandId = useMemo(() => {
    const map = new Map();
    for (const a of activeEval.assignments) {
      map.set(a.demandId, a);
    }
    return map;
  }, [activeEval.assignments]);

  // Initialize Leaflet map centered on Chennai, Tamil Nadu
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: CITY_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      scrollWheelZoom: true,
    });

    map.fitBounds(CITY_BOUNDS, { padding: [26, 26] });

    L.control.zoom({ position: 'topright' }).addTo(map);

    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
      minZoom: 10,
    });

    let errorCount = 0;
    tileLayer.on('tileerror', () => {
      errorCount += 1;
      if (errorCount >= 3) {
        setTileOffline(true);
      }
    });
    tileLayer.on('tileload', () => {
      errorCount = 0;
      setTileOffline(false);
    });

    tileLayer.addTo(map);

    layersRef.current.fallbackGrid = L.layerGroup().addTo(map);
    layersRef.current.radii = L.layerGroup().addTo(map);
    layersRef.current.assignments = L.layerGroup().addTo(map);
    layersRef.current.demands = L.layerGroup().addTo(map);
    layersRef.current.stations = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(mapContainerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Draw fallback spatial coordinate grid for Chennai if OpenStreetMap tiles are unavailable
  useEffect(() => {
    const gridLayer = layersRef.current.fallbackGrid;
    if (!gridLayer) return;
    gridLayer.clearLayers();
    if (!tileOffline) return;

    const stroke = isDark ? 'rgba(168, 184, 214, 0.2)' : 'rgba(16, 28, 53, 0.16)';
    for (let lat = 12.88; lat <= 13.15; lat += 0.03) {
      L.polyline(
        [
          [lat, 80.08],
          [lat, 80.30],
        ],
        { color: stroke, weight: 1, dashArray: '4 4', interactive: false }
      ).addTo(gridLayer);
    }
    for (let lng = 80.08; lng <= 80.30; lng += 0.03) {
      L.polyline(
        [
          [12.88, lng],
          [13.15, lng],
        ],
        { color: stroke, weight: 1, dashArray: '4 4', interactive: false }
      ).addTo(gridLayer);
    }
  }, [tileOffline, isDark]);

  // Pan smoothly when a station is focused from the table
  useEffect(() => {
    if (!focusedStationId || !mapInstanceRef.current) return;
    const station = candidateById.get(focusedStationId);
    if (station) {
      mapInstanceRef.current.panTo([station.lat, station.lng], { animate: true, duration: 0.45 });
      setInspectedItem({ type: 'station', data: station });
    }
  }, [focusedStationId, candidateById]);

  // Render map data layers cleanly on every state change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const { radii, assignments, demands, stations } = layersRef.current;
    radii.clearLayers();
    assignments.clearLayers();
    demands.clearLayers();
    stations.clearLayers();

    const radiusMeters = result.config.maxDistanceKm * 1000;

    // 1. Service Radii Circles
    if (showRadii) {
      if (viewMode === 'baseline' || viewMode === 'compare') {
        for (const id of result.baseline.selectedIds) {
          const st = candidateById.get(id);
          if (!st) continue;
          L.circle([st.lat, st.lng], {
            radius: radiusMeters,
            color: isDark ? '#60a5fa' : '#101C35',
            weight: 1.5,
            dashArray: '5 5',
            fillColor: '#1677FF',
            fillOpacity: viewMode === 'compare' ? 0.05 : 0.09,
            interactive: false,
          }).addTo(radii);
        }
      }

      if (viewMode === 'optimized' || viewMode === 'compare') {
        for (const id of result.optimized.selectedIds) {
          const st = candidateById.get(id);
          if (!st) continue;
          L.circle([st.lat, st.lng], {
            radius: radiusMeters,
            color: '#16B8A6',
            weight: 1.8,
            fillColor: '#16B8A6',
            fillOpacity: 0.11,
            interactive: false,
          }).addTo(radii);
        }
      }
    }

    // 2. Nearest-Station Assignment Lines
    if (showAssignments && activeEval.selectedCount > 0) {
      for (const d of DEMAND_POINTS) {
        const assign = assignmentByDemandId.get(d.id);
        if (!assign || !assign.nearestStationId) continue;
        const st = candidateById.get(assign.nearestStationId);
        if (!st) continue;

        const lineColor = assign.covered
          ? viewMode === 'baseline'
            ? isDark
              ? '#60a5fa'
              : '#101C35'
            : '#1677FF'
          : '#e11d48';

        L.polyline(
          [
            [d.lat, d.lng],
            [st.lat, st.lng],
          ],
          {
            color: lineColor,
            weight: assign.covered ? 1.5 : 1.15,
            opacity: assign.covered ? 0.5 : 0.35,
            dashArray: assign.covered ? undefined : '4 4',
            interactive: false,
          }
        ).addTo(assignments);
      }
    }

    // 3. Demand Points
    if (showDemandPoints) {
      for (const d of DEMAND_POINTS) {
        const assign = assignmentByDemandId.get(d.id);
        const covered = Boolean(assign?.covered);
        const noStations = activeEval.selectedCount === 0;
        const pointColor = noStations ? '#64748b' : covered ? '#1677FF' : '#e11d48';
        const markerRadius = 5 + ((d.demandKwh - 600) / 480) * 4.5;

        const marker = L.circleMarker([d.lat, d.lng], {
          radius: Math.max(5, Math.min(10, markerRadius)),
          color: isDark ? '#091122' : '#ffffff',
          weight: 1.6,
          fillColor: pointColor,
          fillOpacity: 0.9,
        });

        const zoneLabel = ZONE_MAP[d.zone]?.label || d.zone;
        const statusText = noStations
          ? 'No active stations'
          : covered
          ? `Covered (${assign.distanceKm} km to ${assign.nearestStationId})`
          : `Outside Rₘₐₓ (${assign?.distanceKm ?? '—'} km to ${assign?.nearestStationId ?? '—'})`;

        marker.bindTooltip(
          `<div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:11.5px;line-height:1.35;">
            <strong style="font-family:'Space Grotesk',sans-serif;">${escapeHtml(d.id)} · ${escapeHtml(d.name)}</strong><br/>
            <span>${escapeHtml(zoneLabel)} · <span style="font-family:'Space Grotesk',sans-serif;font-variant-numeric:tabular-nums;">${formatNumber(d.demandKwh)} kWh/day</span></span><br/>
            <span style="color:${covered ? '#16B8A6' : '#e11d48'};font-weight:600;">${escapeHtml(
            statusText
          )}</span>
          </div>`,
          { direction: 'top', offset: [0, -6] }
        );

        marker.on('click', () => {
          setInspectedItem({ type: 'demand', data: d, assignment: assign });
        });

        marker.addTo(demands);
      }
    }

    // 4. Candidate Charging Stations
    for (const c of CANDIDATE_STATIONS) {
      const inOpt = optimizedSet.has(c.id);
      const inBase = baselineSet.has(c.id);

      let variant = 'unselected';
      if (viewMode === 'optimized') {
        variant = inOpt ? 'optimized' : 'unselected';
      } else if (viewMode === 'baseline') {
        variant = inBase ? 'baseline' : 'unselected';
      } else {
        if (inOpt && inBase) variant = 'both';
        else if (inOpt) variant = 'optimized';
        else if (inBase) variant = 'baseline';
      }

      const marker = L.marker([c.lat, c.lng], {
        icon: createStationIcon({
          id: c.id,
          variant,
          isFocused: focusedStationId === c.id,
        }),
        zIndexOffset: variant === 'unselected' ? 0 : 400,
      });

      const statusLabel =
        variant === 'both'
          ? 'Recommended (Optimized & Baseline)'
          : variant === 'optimized'
          ? 'Recommended (Greedy Optimized)'
          : variant === 'baseline'
          ? 'Initial Baseline Site'
          : 'Unselected Candidate Site';

      marker.bindTooltip(
        `<div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:11.5px;line-height:1.35;">
          <strong style="font-family:'Space Grotesk',sans-serif;">${escapeHtml(c.id)} · ${escapeHtml(c.name)}</strong><br/>
          <span style="font-family:'Space Grotesk',sans-serif;font-variant-numeric:tabular-nums;">Est. ${formatCurrency(c.cost)} · ${c.chargers} stalls (${c.capacityKw} kW)</span><br/>
          <span style="font-weight:600;color:${
            variant === 'optimized' || variant === 'both' ? '#16B8A6' : '#1677FF'
          };">${escapeHtml(statusLabel)}</span>
        </div>`,
        { direction: 'top', offset: [0, -14] }
      );

      marker.on('click', () => {
        onSelectStation(c.id);
        setInspectedItem({ type: 'station', data: c });
      });

      marker.addTo(stations);
    }
  }, [
    result,
    viewMode,
    isDark,
    showRadii,
    showAssignments,
    showDemandPoints,
    focusedStationId,
    activeEval.selectedCount,
    assignmentByDemandId,
    candidateById,
    optimizedSet,
    baselineSet,
    onSelectStation,
  ]);

  const handleFitCity = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.fitBounds(CITY_BOUNDS, { padding: [26, 26], animate: true });
  };

  const inspectedStationStats = useMemo(() => {
    if (inspectedItem?.type !== 'station') return null;
    const st = inspectedItem.data;
    let servedDemandKwh = 0;
    let withinRadiusCount = 0;

    for (const a of activeEval.assignments) {
      if (a.nearestStationId === st.id && a.covered) {
        const d = demandById.get(a.demandId);
        if (d) servedDemandKwh += d.demandKwh;
        withinRadiusCount += 1;
      }
    }

    return {
      inOptimized: optimizedSet.has(st.id),
      inBaseline: baselineSet.has(st.id),
      servedDemandKwh,
      withinRadiusCount,
    };
  }, [inspectedItem, activeEval.assignments, demandById, optimizedSet, baselineSet]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#101C35]/8 bg-white/88 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md transition-colors duration-300 dark:border-white/10 dark:bg-[#101C35]/86">
      {/* Top Overlay Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#101C35]/8 px-4 py-3 dark:border-white/10">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[#16B8A6]" />
          <h2 className="font-display text-[15px] font-semibold tracking-tight text-[#101C35] dark:text-white">
            Chennai Spatial Placement Map
          </h2>
          <span className="hidden rounded-full bg-[#1677FF]/8 px-2.5 py-0.5 text-[11px] font-medium text-[#1677FF] dark:bg-[#1677FF]/20 dark:text-blue-300 sm:inline-block">
            OpenStreetMap · Illustrative Chennai sites
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowRadii((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              showRadii
                ? 'border-[#16B8A6]/35 bg-[#16B8A6]/12 text-[#0d8b7d] dark:border-[#16B8A6]/35 dark:text-[#16B8A6]'
                : 'border-[#101C35]/10 bg-white text-slate-600 dark:border-white/12 dark:bg-white/5 dark:text-[#a8b8d6]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Radii ({result.config.maxDistanceKm} km)
          </button>

          <button
            type="button"
            onClick={() => setShowAssignments((v) => !v)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              showAssignments
                ? 'border-[#1677FF]/35 bg-[#1677FF]/10 text-[#1677FF] dark:border-[#1677FF]/35 dark:text-blue-300'
                : 'border-[#101C35]/10 bg-white text-slate-600 dark:border-white/12 dark:bg-white/5 dark:text-[#a8b8d6]'
            }`}
          >
            Nearest Links
          </button>

          <button
            type="button"
            onClick={() => setShowDemandPoints((v) => !v)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              showDemandPoints
                ? 'border-[#101C35]/20 bg-[#101C35]/6 text-[#101C35] dark:border-white/25 dark:bg-white/12 dark:text-white'
                : 'border-[#101C35]/10 bg-white text-slate-600 dark:border-white/12 dark:bg-white/5 dark:text-[#a8b8d6]'
            }`}
          >
            Demand (38)
          </button>

          <button
            type="button"
            onClick={handleFitCity}
            title="Fit Chennai metro bounds"
            className="inline-flex items-center gap-1 rounded-lg border border-[#101C35]/10 bg-white px-2.5 py-1 text-xs font-medium text-[#101C35] transition hover:bg-slate-50 dark:border-white/12 dark:bg-white/6 dark:text-slate-200 dark:hover:bg-white/12"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Fit Chennai
          </button>
        </div>
      </div>

      {/* Map Canvas Container */}
      <div className="relative isolate h-[480px] w-full sm:h-[540px]">
        <div ref={mapContainerRef} className="z-0 h-full w-full" />

        {/* Offline tile fallback badge */}
        {tileOffline && (
          <div className="pointer-events-none absolute top-3 left-3 z-[450] flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-white/92 px-3 py-1.5 text-[11.5px] font-medium text-amber-800 shadow-sm backdrop-blur-md dark:bg-[#101C35]/92 dark:text-amber-200">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            Offline basemap fallback — Chennai coordinates remain interactive
          </div>
        )}

        {/* Empty State Overlay when 0 stations placed */}
        {activeEval.selectedCount === 0 && (
          <div className="absolute inset-x-4 top-1/2 z-[450] mx-auto max-w-sm -translate-y-1/2 rounded-2xl border border-[#101C35]/10 bg-white/95 p-5 text-center shadow-lg backdrop-blur-xl dark:border-white/12 dark:bg-[#101C35]/95">
            <AlertCircle className="mx-auto h-7 w-7 text-rose-500" />
            <h3 className="mt-2 font-display text-sm font-semibold text-[#101C35] dark:text-white">
              No Stations Selected Under Current Budget
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-[#a8b8d6]">
              {result.notice ||
                'Increase the INR installation budget or target station count to display placements.'}
            </p>
            <button
              type="button"
              onClick={onApplyMinBudget}
              className="mt-3 rounded-xl bg-[#1677FF] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0e66e5]"
            >
              Set Minimum Viable Budget ({formatCurrency(result.minCandidateCost)})
            </button>
          </div>
        )}

        {/* Floating Selection Inspector Card (Bottom-Left) */}
        <AnimatePresence>
          {inspectedItem && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-3 left-3 z-[450] w-[calc(100%-1.5rem)] max-w-xs rounded-2xl border border-[#101C35]/10 bg-white/95 p-3.5 shadow-xl backdrop-blur-xl dark:border-white/14 dark:bg-[#101C35]/95"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wide text-[#16B8A6]">
                    {inspectedItem.type === 'station' ? 'Illustrative Parcel' : 'Sample Demand'} ·{' '}
                    {inspectedItem.data.id}
                  </span>
                  <h4 className="font-display text-[13.5px] font-semibold text-[#101C35] dark:text-white">
                    {inspectedItem.data.name}
                  </h4>
                </div>
                <button
                  type="button"
                  aria-label="Close inspector"
                  onClick={() => setInspectedItem(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-[#101C35] dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {inspectedItem.type === 'station' && inspectedStationStats ? (
                <div className="mt-2.5 space-y-2 text-xs">
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#101C35]/4 p-2.5 dark:bg-white/6">
                    <div>
                      <div className="text-[10.5px] text-slate-500 dark:text-[#8fa3c8]">
                        Est. CapEx (INR)
                      </div>
                      <div className="font-mono-tabular font-semibold text-[#101C35] dark:text-white">
                        {formatCurrency(inspectedItem.data.cost)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10.5px] text-slate-500 dark:text-[#8fa3c8]">
                        Capacity
                      </div>
                      <div className="font-mono-tabular font-semibold text-[#101C35] dark:text-white">
                        {inspectedItem.data.chargers} stalls · {inspectedItem.data.capacityKw} kW
                      </div>
                    </div>
                    <div>
                      <div className="text-[10.5px] text-slate-500 dark:text-[#8fa3c8]">
                        Accessibility
                      </div>
                      <div className="font-mono-tabular font-semibold text-[#101C35] dark:text-white">
                        {(inspectedItem.data.accessibility * 100).toFixed(0)} / 100
                      </div>
                    </div>
                    <div>
                      <div className="text-[10.5px] text-slate-500 dark:text-[#8fa3c8]">
                        Assigned Demand
                      </div>
                      <div className="font-mono-tabular font-semibold text-[#101C35] dark:text-white">
                        {inspectedStationStats.withinRadiusCount} pts ·{' '}
                        {formatNumber(inspectedStationStats.servedDemandKwh)} kWh
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-[#a8b8d6]">
                    {inspectedItem.data.notes}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                        inspectedStationStats.inOptimized
                          ? 'bg-[#16B8A6]/14 text-[#0d8b7d] dark:text-[#16B8A6]'
                          : 'bg-slate-100 text-slate-500 dark:bg-white/6 dark:text-slate-400'
                      }`}
                    >
                      {inspectedStationStats.inOptimized ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <XCircle className="h-3 w-3" />
                      )}
                      Greedy Optimized
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                        inspectedStationStats.inBaseline
                          ? 'bg-[#1677FF]/14 text-[#1677FF] dark:text-blue-300'
                          : 'bg-slate-100 text-slate-500 dark:bg-white/6 dark:text-slate-400'
                      }`}
                    >
                      Initial Baseline
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mt-2.5 space-y-1.5 text-xs">
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#101C35]/4 p-2.5 dark:bg-white/6">
                    <div>
                      <div className="text-[10.5px] text-slate-500 dark:text-[#8fa3c8]">
                        Daily Demand
                      </div>
                      <div className="font-mono-tabular font-semibold text-[#101C35] dark:text-white">
                        {formatNumber(inspectedItem.data.demandKwh)} kWh/d
                      </div>
                    </div>
                    <div>
                      <div className="text-[10.5px] text-slate-500 dark:text-[#8fa3c8]">
                        Corridor
                      </div>
                      <div className="font-medium text-[#101C35] dark:text-white">
                        {ZONE_MAP[inspectedItem.data.zone]?.label}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10.5px] text-slate-500 dark:text-[#8fa3c8]">
                        Nearest Station
                      </div>
                      <div className="font-mono-tabular font-semibold text-[#101C35] dark:text-white">
                        {inspectedItem.assignment?.nearestStationId || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10.5px] text-slate-500 dark:text-[#8fa3c8]">
                        Distance
                      </div>
                      <div className="font-mono-tabular font-semibold text-[#101C35] dark:text-white">
                        {inspectedItem.assignment?.distanceKm !== null &&
                        inspectedItem.assignment?.distanceKm !== undefined
                          ? `${inspectedItem.assignment.distanceKm} km`
                          : '—'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-[#a8b8d6]">
                    <span>Peak: {inspectedItem.data.peakWindow}</span>
                    <span
                      className={`font-semibold ${
                        inspectedItem.assignment?.covered
                          ? 'text-[#16B8A6]'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {inspectedItem.assignment?.covered ? 'Within Rₘₐₓ' : 'Uncovered'}
                    </span>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Map Legend (Bottom-Right) */}
        <div className="absolute right-3 bottom-7 z-[440] hidden flex-col gap-1.5 rounded-xl border border-[#101C35]/10 bg-white/92 px-3 py-2.5 text-[11px] shadow-md backdrop-blur-md dark:border-white/12 dark:bg-[#101C35]/92 sm:flex">
          <div className="flex items-center gap-2 text-[#101C35] dark:text-slate-100">
            <span className="h-3 w-3 rounded-full bg-[#16B8A6] ring-2 ring-white dark:ring-[#101C35]" />
            <span>Recommended (Optimized)</span>
          </div>
          {(viewMode === 'baseline' || viewMode === 'compare') && (
            <div className="flex items-center gap-2 text-[#101C35] dark:text-slate-100">
              <span className="h-3 w-3 rounded-full bg-[#101C35] ring-2 ring-[#1677FF]" />
              <span>Initial Baseline</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-[#101C35] dark:text-slate-100">
            <span className="h-3 w-3 rounded-full border-2 border-dashed border-slate-500 bg-white dark:bg-slate-800" />
            <span>Unselected Candidate</span>
          </div>
          <div className="my-0.5 h-px bg-[#101C35]/10 dark:bg-white/10" />
          <div className="flex items-center gap-2 text-[#101C35] dark:text-slate-100">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1677FF]" />
            <span>Covered Demand</span>
          </div>
          <div className="flex items-center gap-2 text-[#101C35] dark:text-slate-100">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
            <span>Uncovered Demand</span>
          </div>
        </div>
      </div>
    </div>
  );
}
