/**
 * Free, zero-API-key map link builders and coordinate validation helpers.
 */

export function parseValidCoordinates(lat, lng) {
  if (lat === '' || lng === '' || lat === null || lng === null || lat === undefined || lng === undefined) {
    return null;
  }
  const latNum = typeof lat === 'number' ? lat : parseFloat(String(lat).trim());
  const lngNum = typeof lng === 'number' ? lng : parseFloat(String(lng).trim());
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) return null;
  if (latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) return null;
  return { latitude: latNum, longitude: lngNum };
}

export function normalizeAddressKey(addr) {
  return String(addr || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * Determines whether saved coordinates actually belong to the currently displayed address.
 * Prevents showing a pin stuck at an old office location after an address update.
 */
export function resolveOfficeMapState({ address, contact }) {
  const coords = parseValidCoordinates(contact?.office_latitude, contact?.office_longitude);
  const precision = contact?.office_geocode_precision || 'locality';
  const geocodedAddress = contact?.office_geocoded_address || '';
  const hasMatch =
    Boolean(coords) &&
    precision !== 'unresolved' &&
    (!geocodedAddress || normalizeAddressKey(geocodedAddress) === normalizeAddressKey(address));

  if (!hasMatch) {
    return {
      hasCoords: false,
      latitude: null,
      longitude: null,
      precision: precision === 'unresolved' ? 'unresolved' : 'stale',
      label: '',
      zoom: 14,
      isApproximate: false,
    };
  }

  const parsedZoom = parseInt(contact?.office_map_zoom, 10);
  const defaultZoom = precision === 'manual' || precision === 'exact' ? 16 : precision === 'postal' ? 13 : 14;
  return {
    hasCoords: true,
    latitude: coords.latitude,
    longitude: coords.longitude,
    precision,
    label: contact?.office_geocode_label || '',
    zoom: Number.isFinite(parsedZoom) ? Math.min(18, Math.max(4, parsedZoom)) : defaultZoom,
    isApproximate: precision === 'locality' || precision === 'postal',
  };
}

/**
 * Builds a free Google Maps search / directions URL (no API key required).
 * Uses exact coordinates only when precision is `manual` or `exact`; otherwise
 * searches the full postal address so Google Maps pinpoints the exact industrial estate.
 */
export function buildGoogleMapsUrl({ address, latitude, longitude, precision }) {
  const cleanAddr = String(address || '').trim();
  const coords = parseValidCoordinates(latitude, longitude);
  if (coords && (precision === 'manual' || precision === 'exact')) {
    return `https://www.google.com/maps/search/?api=1&query=${coords.latitude},${coords.longitude}`;
  }
  if (cleanAddr) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cleanAddr)}`;
  }
  if (coords) {
    return `https://www.google.com/maps/search/?api=1&query=${coords.latitude},${coords.longitude}`;
  }
  return 'https://www.google.com/maps';
}

export function buildOpenStreetMapUrl({ latitude, longitude, zoom = 15 }) {
  const coords = parseValidCoordinates(latitude, longitude);
  if (!coords) return 'https://www.openstreetmap.org';
  return `https://www.openstreetmap.org/?mlat=${coords.latitude}&mlon=${coords.longitude}#map=${zoom}/${coords.latitude}/${coords.longitude}`;
}
