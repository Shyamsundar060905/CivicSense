import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { Issue, TrafficHotspot } from '../types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { categoryById, statusLabels } from '../lib/cityData';
import { cn } from '@/lib/utils';
import 'leaflet/dist/leaflet.css';

const DEFAULT_CENTER: [number, number] = [12.9716, 77.5946];
const statusMarkerColor: Record<Issue['status'], string> = {
  open: '#ef4444',
  'in-progress': '#3b82f6',
  closed: '#22c55e',
};

const statusBadgeVariant: Record<
  Issue['status'],
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  open: 'destructive',
  'in-progress': 'default',
  closed: 'secondary',
};

const congestionMarkerColor: Record<TrafficHotspot['congestion'], string> = {
  moderate: '#f59e0b',
  heavy: '#f97316',
  severe: '#dc2626',
};

const congestionLabel: Record<TrafficHotspot['congestion'], string> = {
  moderate: 'Moderate',
  heavy: 'Heavy',
  severe: 'Severe',
};

const createMarkerIcon = (color: string, selected = false) =>
  L.divIcon({
    className: '',
    html: `<span style="
      display:block;
      width:${selected ? 16 : 13}px;
      height:${selected ? 16 : 13}px;
      background:${color};
      border:2px solid white;
      border-radius:9999px;
      box-shadow:0 1px 4px rgba(0,0,0,0.35);
    "></span>`,
    iconSize: [selected ? 16 : 13, selected ? 16 : 13],
    iconAnchor: [selected ? 8 : 6.5, selected ? 8 : 6.5],
    popupAnchor: [0, -8],
  });

const createTrafficIcon = (color: string, selected = false) =>
  L.divIcon({
    className: '',
    html: `<span style="
      display:flex;
      align-items:center;
      justify-content:center;
      width:${selected ? 28 : 24}px;
      height:${selected ? 28 : 24}px;
      background:${color};
      color:white;
      border:2px solid white;
      border-radius:9999px;
      box-shadow:0 2px 8px rgba(0,0,0,0.35);
      font-size:12px;
      font-weight:700;
      line-height:1;
    ">T</span>`,
    iconSize: [selected ? 28 : 24, selected ? 28 : 24],
    iconAnchor: [selected ? 14 : 12, selected ? 14 : 12],
    popupAnchor: [0, -12],
  });

interface IssuesMapProps {
  issues: Issue[];
  trafficHotspots?: TrafficHotspot[];
  selectedId?: string | null;
  selectedTrafficId?: string | null;
  onSelect?: (issue: Issue) => void;
  onSelectTraffic?: (hotspot: TrafficHotspot) => void;
  className?: string;
}

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) {
      map.setView(DEFAULT_CENTER, 11);
      return;
    }
    if (points.length === 1) {
      map.setView(points[0], 14);
      return;
    }
    map.fitBounds(L.latLngBounds(points), { padding: [48, 48], maxZoom: 15 });
  }, [map, points]);

  return null;
}

function PanToSelected({
  issue,
}: {
  issue: Pick<Issue, 'latitude' | 'longitude'> | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (issue?.latitude == null || issue?.longitude == null) return;
    map.panTo([issue.latitude, issue.longitude], { animate: true });
  }, [issue, map]);

  return null;
}

export const IssuesMap = ({
  issues,
  trafficHotspots = [],
  selectedId,
  selectedTrafficId,
  onSelect,
  onSelectTraffic,
  className,
}: IssuesMapProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const mappedIssues = useMemo(
    () =>
      issues.filter(
        (issue) =>
          typeof issue.latitude === 'number' &&
          typeof issue.longitude === 'number'
      ),
    [issues]
  );

  const points = useMemo(
    () => [
      ...mappedIssues.map(
        (issue) => [issue.latitude!, issue.longitude!] as [number, number]
      ),
      ...trafficHotspots.map(
        (hotspot) => [hotspot.latitude, hotspot.longitude] as [number, number]
      ),
    ],
    [mappedIssues, trafficHotspots]
  );

  const selectedIssue =
    mappedIssues.find((issue) => issue._id === selectedId) ?? null;

  useEffect(() => {
    setReady(true);

    return () => {
      setReady(false);
      if (containerRef.current) {
        const leafletContainer =
          containerRef.current.querySelector('.leaflet-container');
        if (leafletContainer) {
          delete (leafletContainer as HTMLElement & { _leaflet_id?: number })
            ._leaflet_id;
        }
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative z-0 overflow-hidden rounded-lg border bg-muted/20',
        className
      )}
    >
      {ready && (
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={12}
          className="h-full w-full"
          scrollWheelZoom
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          />
          <FitBounds points={points} />
          <PanToSelected issue={selectedIssue} />

          {mappedIssues.map((issue) => {
            const selected = issue._id === selectedId;
            return (
              <Marker
                key={issue._id}
                position={[issue.latitude!, issue.longitude!]}
                icon={createMarkerIcon(
                  statusMarkerColor[issue.status],
                  selected
                )}
                eventHandlers={{
                  click: () => onSelect?.(issue),
                }}
              >
                <Popup>
                  <div className="min-w-[180px] space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={statusBadgeVariant[issue.status]}>
                        {statusLabels[issue.status]}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {categoryById[issue.category]?.name || issue.category}
                      </span>
                    </div>
                    <p className="text-sm font-medium leading-snug">
                      {issue.title}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {issue.location}
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 w-full"
                      asChild
                    >
                      <Link to={`/issue/${issue._id}`}>View report</Link>
                    </Button>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {trafficHotspots.map((hotspot) => {
            const selected = hotspot.id === selectedTrafficId;
            return (
              <Marker
                key={hotspot.id}
                position={[hotspot.latitude, hotspot.longitude]}
                icon={createTrafficIcon(
                  congestionMarkerColor[hotspot.congestion],
                  selected
                )}
                eventHandlers={{
                  click: () => onSelectTraffic?.(hotspot),
                }}
              >
                <Popup>
                  <div className="min-w-[190px] space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="destructive">
                        {congestionLabel[hotspot.congestion]} traffic
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {hotspot.delayMinutes} min delay
                      </span>
                    </div>
                    <p className="text-sm font-medium leading-snug">
                      {hotspot.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {hotspot.area}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {hotspot.reportCount > 0
                        ? `${hotspot.reportCount} related report${hotspot.reportCount === 1 ? '' : 's'} nearby`
                        : 'Estimated from nearby corridor activity'}
                    </p>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      )}
    </div>
  );
};

export const hasMapCoordinates = (issue: Issue) =>
  typeof issue.latitude === 'number' && typeof issue.longitude === 'number';
