import React, { useEffect, useId, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, ExternalLink, Maximize2 } from 'lucide-react';
import { buildGoogleMapsUrl, parseValidCoordinates } from '../utils/mapLinks';

const CARTO_POSITRON_TILES = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
const OSM_FALLBACK_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createCrimsonMarkerIcon() {
  return L.divIcon({
    className: 'onecore-map-marker-wrapper',
    html: `
      <div class="onecore-map-pin-wrap" aria-hidden="true">
        <span class="onecore-map-pulse"></span>
        <svg viewBox="0 0 36 46" width="32" height="41" xmlns="http://www.w3.org/2000/svg" class="onecore-map-pin-svg">
          <path
            d="M18 1.5C9.44 1.5 2.5 8.44 2.5 17c0 11.4 13.72 25.43 14.31 26.02a1.68 1.68 0 0 0 2.38 0C19.78 42.43 33.5 28.4 33.5 17 33.5 8.44 26.56 1.5 18 1.5Z"
            fill="#D52B1E"
            stroke="#FFFFFF"
            stroke-width="2.5"
          />
          <circle cx="18" cy="17" r="6.25" fill="#FFFFFF" />
          <circle cx="18" cy="17" r="2.7" fill="#D52B1E" />
        </svg>
      </div>
    `,
    iconSize: [32, 41],
    iconAnchor: [16, 40],
    popupAnchor: [0, -38],
  });
}

/**
 * Red-and-white themed Leaflet map backed by free OpenStreetMap / CARTO Positron tiles.
 * Zero Google APIs or paid keys required.
 *
 * Props:
 * - latitude, longitude: valid coordinates (optional; shows clean fallback if omitted/invalid)
 * - address: text address used for popup, aria-label, and free external map link
 * - zoom: initial zoom level (default 14)
 * - compact: disables pan/wheel so mobile scrolling is never trapped
 * - showZoomControls: toggles red-and-white +/- buttons
 * - draggablePin: enables dragging & click-to-reposition (used in Admin Panel)
 * - onPinMove: callback ({ latitude, longitude }) when admin moves the pin
 * - onExpand: optional callback to open a full-screen interactive modal
 * - isApproximate: shows subtle crimson area halo around locality/postal pins
 * - className: outer container classes
 */
export default function OfficeLocationMap({
  latitude,
  longitude,
  address,
  precision,
  label,
  zoom = 14,
  compact = false,
  showZoomControls = true,
  draggablePin = false,
  onPinMove,
  onExpand,
  isApproximate = false,
  className = '',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const circleRef = useRef(null);
  const tileLayerRef = useRef(null);
  const tileErrorCountRef = useRef(0);
  const usingFallbackTilesRef = useRef(false);
  const onPinMoveRef = useRef(onPinMove);
  const gridPatternId = useId().replace(/:/g, '');

  const [tilesFailed, setTilesFailed] = useState(false);

  useEffect(() => {
    onPinMoveRef.current = onPinMove;
  }, [onPinMove]);

  const coords = parseValidCoordinates(latitude, longitude);
  const externalUrl = buildGoogleMapsUrl({ address, latitude, longitude, precision });

  // Initialize Leaflet map once when valid coords exist
  useEffect(() => {
    if (!coords || !containerRef.current) return;

    setTilesFailed(false);
    tileErrorCountRef.current = 0;
    usingFallbackTilesRef.current = false;

    const map = L.map(containerRef.current, {
      center: [coords.latitude, coords.longitude],
      zoom,
      zoomControl: !compact && showZoomControls,
      attributionControl: true,
      scrollWheelZoom: false,
      dragging: !compact,
      touchZoom: !compact,
      doubleClickZoom: !compact,
      boxZoom: !compact,
      keyboard: !compact,
      tap: !compact,
    });

    map.attributionControl.setPrefix('');

    const attachTileLayer = (isFallback) => {
      const url = isFallback ? OSM_FALLBACK_TILES : CARTO_POSITRON_TILES;
      const attribution = isFallback
        ? '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OSM</a>'
        : '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OSM</a> &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer">CARTO</a>';

      const layer = L.tileLayer(url, {
        attribution,
        maxZoom: 19,
        subdomains: isFallback ? 'abc' : 'abcd',
        className: isFallback ? 'onecore-osm-monochrome-tile' : 'onecore-carto-light-tile',
      });

      layer.on('tileerror', () => {
        tileErrorCountRef.current += 1;
        if (!usingFallbackTilesRef.current && tileErrorCountRef.current >= 2) {
          usingFallbackTilesRef.current = true;
          tileErrorCountRef.current = 0;
          try {
            map.removeLayer(layer);
          } catch {}
          tileLayerRef.current = attachTileLayer(true);
        } else if (usingFallbackTilesRef.current && tileErrorCountRef.current >= 3) {
          setTilesFailed(true);
        }
      });

      layer.addTo(map);
      return layer;
    };

    tileLayerRef.current = attachTileLayer(false);

    const marker = L.marker([coords.latitude, coords.longitude], {
      icon: createCrimsonMarkerIcon(),
      draggable: draggablePin,
      title: address || 'Onecore Pharma Registered Office',
      alt: address || 'Onecore Pharma Registered Office',
    }).addTo(map);

    if (!compact && address) {
      marker.bindPopup(
        `<div class="onecore-map-popup">
          <div class="onecore-map-popup-title">Onecore Pharma</div>
          <div class="onecore-map-popup-addr">${escapeHtml(address)}</div>
        </div>`,
        { maxWidth: 230, closeButton: false }
      );
    }

    if (draggablePin) {
      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        if (onPinMoveRef.current) {
          onPinMoveRef.current({
            latitude: Number(pos.lat.toFixed(7)),
            longitude: Number(pos.lng.toFixed(7)),
          });
        }
      });

      map.on('click', (evt) => {
        const { lat, lng } = evt.latlng;
        marker.setLatLng([lat, lng]);
        if (circleRef.current) {
          circleRef.current.setLatLng([lat, lng]);
        }
        if (onPinMoveRef.current) {
          onPinMoveRef.current({
            latitude: Number(lat.toFixed(7)),
            longitude: Number(lng.toFixed(7)),
          });
        }
      });
    }

    let circle = null;
    if (isApproximate) {
      circle = L.circle([coords.latitude, coords.longitude], {
        radius: precision === 'postal' ? 1200 : 450,
        color: '#D52B1E',
        weight: 1.5,
        opacity: 0.55,
        fillColor: '#D52B1E',
        fillOpacity: 0.1,
        dashArray: '4 4',
      }).addTo(map);
    }

    mapRef.current = map;
    markerRef.current = marker;
    circleRef.current = circle;

    // Ensure Leaflet measures accurately inside animated/responsive flex containers
    const resizeTimer = setTimeout(() => {
      try {
        map.invalidateSize();
      } catch {}
    }, 180);

    let observer = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      observer = new ResizeObserver(() => {
        try {
          map.invalidateSize();
        } catch {}
      });
      observer.observe(containerRef.current);
    }

    return () => {
      clearTimeout(resizeTimer);
      if (observer) observer.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      circleRef.current = null;
      tileLayerRef.current = null;
    };
    // Re-init map when core interaction mode changes; coordinate updates are handled smoothly below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(coords), compact, showZoomControls, draggablePin]);

  // Smoothly update center, pin, popup, and approximate halo when coordinates/address change
  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker || !coords) return;

    const currentPos = marker.getLatLng();
    const moved =
      Math.abs(currentPos.lat - coords.latitude) > 0.00001 ||
      Math.abs(currentPos.lng - coords.longitude) > 0.00001;

    if (moved) {
      marker.setLatLng([coords.latitude, coords.longitude]);
      map.setView([coords.latitude, coords.longitude], zoom, { animate: true });
    } else if (map.getZoom() !== zoom && !draggablePin) {
      map.setZoom(zoom);
    }

    if (!compact && address) {
      marker.setPopupContent(
        `<div class="onecore-map-popup">
          <div class="onecore-map-popup-title">Onecore Pharma</div>
          <div class="onecore-map-popup-addr">${escapeHtml(address)}</div>
        </div>`
      );
    }

    if (circleRef.current) {
      map.removeLayer(circleRef.current);
      circleRef.current = null;
    }
    if (isApproximate) {
      circleRef.current = L.circle([coords.latitude, coords.longitude], {
        radius: precision === 'postal' ? 1200 : 450,
        color: '#D52B1E',
        weight: 1.5,
        opacity: 0.55,
        fillColor: '#D52B1E',
        fillOpacity: 0.1,
        dashArray: '4 4',
      }).addTo(map);
    }
  }, [coords?.latitude, coords?.longitude, zoom, address, isApproximate, precision, compact, draggablePin]);

  // Fallback card when coordinates are missing, stale, unresolved, or map tiles are unreachable
  if (!coords || tilesFailed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#FFF5F5] via-white to-[#FDECEC] flex flex-col items-center justify-center text-center p-4 select-none ${className}`}
        role="region"
        aria-label={address ? `Location map link for ${address}` : 'Office location map'}
      >
        {/* Crisp red-on-white architectural map grid pattern */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern id={`onecore-fallback-map-${gridPatternId}`} width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#D52B1E" strokeOpacity="0.14" strokeWidth="1" />
              <circle cx="0" cy="0" r="1.1" fill="#D52B1E" fillOpacity="0.2" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#onecore-fallback-map-${gridPatternId})`} />
          <path
            d="M -10 75 Q 70 40 160 80 T 340 50"
            fill="none"
            stroke="#D52B1E"
            strokeOpacity="0.18"
            strokeWidth="2.5"
          />
          <path
            d="M 30 -10 Q 55 95 45 220"
            fill="none"
            stroke="#D52B1E"
            strokeOpacity="0.14"
            strokeWidth="2"
          />
        </svg>

        <div className="relative z-10 flex flex-col items-center gap-2">
          <div className="w-11 h-11 rounded-full bg-[#D52B1E] text-white flex items-center justify-center shadow-md ring-4 ring-white">
            <MapPin className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-ui font-bold uppercase tracking-wider text-[#B52015] leading-tight">
            {tilesFailed ? 'Map Unavailable' : 'View on Map'}
          </span>
          {!compact && (
            <p className="text-xs text-[#4B5563] max-w-[200px] leading-snug">
              {tilesFailed
                ? 'Live map tiles could not load. Open directly in Maps.'
                : 'Map pin is pending update for this address.'}
            </p>
          )}
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#D52B1E]/35 text-[11px] font-semibold text-[#B52015] hover:bg-[#D52B1E] hover:text-white transition-colors shadow-xs"
          >
            <span>Open</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#FFF8F8] onecore-map-shell ${className}`}
      role="region"
      aria-label={`Interactive red and white map showing ${address || label || 'Onecore Pharma office'}`}
    >
      {/* Leaflet Canvas */}
      <div ref={containerRef} className="w-full h-full z-0" />

      {/* Subtle crimson inner frame accent for crisp red-and-white contrast */}
      <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#D52B1E]/20 z-[400]" aria-hidden="true" />

      {/* Compact mobile overlay: taps expand full map modal instead of trapping page scroll */}
      {compact && onExpand && (
        <button
          type="button"
          onClick={onExpand}
          aria-label="Open full interactive map"
          className="absolute inset-0 z-[450] bg-transparent hover:bg-[#D52B1E]/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D52B1E] transition-colors cursor-pointer"
        >
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 border border-[#D52B1E]/25 text-[10px] font-ui font-bold uppercase tracking-wider text-[#B52015] shadow-xs">
            <Maximize2 className="w-2.5 h-2.5" />
            <span>Map</span>
          </span>
        </button>
      )}

      {/* Expand control button on interactive desktop map */}
      {!compact && onExpand && (
        <button
          type="button"
          onClick={onExpand}
          title="Expand map"
          aria-label="Expand map in modal"
          className="absolute top-3 right-3 z-[450] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/95 hover:bg-[#D52B1E] text-[#B52015] hover:text-white border border-[#D52B1E]/25 text-[11px] font-ui font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <Maximize2 className="w-3 h-3" />
          <span className="hidden sm:inline">Expand</span>
        </button>
      )}
    </div>
  );
}
