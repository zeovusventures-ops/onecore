/**
 * Free OpenStreetMap Nominatim Geocoding Service
 *
 * Converts a plain-text postal address into map coordinates without any paid API
 * or API key. Includes progressive fallback queries tailored for Indian addresses
 * (unit prefixes, Survey No., parenthetical directions, and district/PIN formatting)
 * while respecting Nominatim's usage policy (1 req/sec + identifying User-Agent).
 */

import { query } from '../config/db.js';

const NOMINATIM_ENDPOINT = 'https://nominatim.openstreetmap.org/search';
const USER_AGENT = process.env.GEOCODE_USER_AGENT || 'OnecorePharmaWebsite/1.0 (info@onecorepharma.in)';
const REQUEST_TIMEOUT_MS = 6000;
const NOMINATIM_MIN_DELAY_MS = 1050;

export const DEFAULT_OFFICE_ADDRESS =
  '111/A, Part A, Kushal Mangal Industrial Estate, Survey No. 16, Tungareshwar Phata, Sativali, Vasai (East), Thane - 401208, Maharashtra';

export const isDummyAddress = (val) =>
  !val || /industrial area,\s*hyderabad|bio-innovation park|corporate headquarters,\s*mumbai/i.test(String(val));

export function normalizeAddressForComparison(addr) {
  return String(addr || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function validateCoordinates(lat, lng) {
  if (lat === '' || lng === '' || lat === null || lng === null || lat === undefined || lng === undefined) {
    return null;
  }
  const latNum = typeof lat === 'number' ? lat : parseFloat(String(lat).trim());
  const lngNum = typeof lng === 'number' ? lng : parseFloat(String(lng).trim());
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) return null;
  if (latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) return null;
  return {
    latitude: Number(latNum.toFixed(7)),
    longitude: Number(lngNum.toFixed(7)),
  };
}

export function getDefaultZoomForPrecision(precision) {
  switch (precision) {
    case 'manual':
    case 'exact':
      return 16;
    case 'street':
      return 15;
    case 'locality':
      return 14;
    case 'postal':
      return 13;
    default:
      return 14;
  }
}

/**
 * Generates progressive, deduplicated search queries from most-specific to
 * locality/PIN-level so Indian addresses with unit/survey prefixes resolve cleanly.
 */
export function buildGeocodeCandidates(rawAddress) {
  const cleaned = String(rawAddress || '')
    .replace(/\r?\n/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return [];

  const candidates = [];
  const seen = new Set();
  const add = (q, precision) => {
    const val = String(q || '').replace(/\s*,\s*,+/g, ', ').replace(/^,\s*|,\s*$/g, '').trim();
    if (val.length < 3) return;
    const key = val.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push({ query: val, precision });
  };

  // Extract Indian 6-digit PIN code if present
  const pinMatch = cleaned.match(/\b(\d{6})\b/);
  const pin = pinMatch ? pinMatch[1] : null;

  // Extract comma-separated segments and clean noisy unit/survey prefixes
  const rawParts = cleaned
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  const meaningfulParts = rawParts
    .map((part) =>
      part
        .replace(/[()]/g, ' ')
        .replace(/\b(survey|plot|flat|unit|shop|office|gala|part|floor|wing|sector|phase|no\.?)\b[^,]*/gi, (match) =>
          // Keep "Sector 5" / "Phase 2" style names, strip "Survey No. 16" / "Part A"
          /^(sector|phase)\s+\w+/i.test(match) ? match : ''
        )
        .replace(/^\d+[a-z]?\/\s*[a-z0-9-]+$/i, '')
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter((part) => part.length > 1);

  // Extract likely locality/city tokens (e.g. "Sativali", "Vasai East")
  const localityTokens = meaningfulParts.filter(
    (part) =>
      !/\b\d{6}\b/.test(part) &&
      !/^(india|maharashtra|gujarat|karnataka|tamil nadu|telangana|delhi|uttar pradesh|rajasthan|west bengal|kerala|punjab|haryana|madhya pradesh)$/i.test(part) &&
      !/estate|phata|survey|building|tower|complex|plaza|park/i.test(part)
  );

  // 1. Cleaned full address
  add(cleaned.replace(/[()]/g, ' ').replace(/\s*-\s*(\d{6})\b/, ' $1'), 'exact');

  // 2. Meaningful estate/street + locality + PIN/state
  if (meaningfulParts.length >= 2) {
    add(meaningfulParts.join(', '), 'street');
  }

  // 3. Most specific locality paired with PIN code (highly accurate in India, e.g. "Sativali, 401208")
  if (pin && localityTokens.length >= 1) {
    add(`${localityTokens[0]}, ${pin}`, 'locality');
    if (localityTokens.length >= 2) {
      add(`${localityTokens[0]}, ${localityTokens[1].replace(/\b(east|west|north|south)\b/gi, '').trim()}`, 'locality');
    }
  }

  // 4. First two locality/city tokens (e.g. "Sativali, Vasai")
  if (localityTokens.length >= 2) {
    const cityToken = localityTokens[1].replace(/\b(east|west|north|south)\b/gi, '').trim();
    add(`${localityTokens[0]}, ${localityTokens[1]}`, 'locality');
    if (cityToken && cityToken !== localityTokens[1]) {
      add(`${localityTokens[0]}, ${cityToken}`, 'locality');
    }
  }

  // 5. Fallback to postal code + country/state
  if (pin) {
    add(`${pin}, India`, 'postal');
  }

  // 6. Final tail fallback (last 2–3 meaningful parts)
  if (meaningfulParts.length >= 2) {
    add(meaningfulParts.slice(-2).join(', '), 'postal');
  }

  return candidates.slice(0, 6);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchNominatim(searchQuery) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const url = `${NOMINATIM_ENDPOINT}?format=jsonv2&limit=1&addressdetails=1&q=${encodeURIComponent(searchQuery)}`;
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json',
      },
    });
    if (!res.ok) {
      throw new Error(`Nominatim HTTP ${res.status}`);
    }
    const results = await res.json();
    if (!Array.isArray(results) || results.length === 0) return null;
    const hit = results[0];
    const coords = validateCoordinates(hit.lat, hit.lon);
    if (!coords) return null;
    return {
      ...coords,
      label: hit.display_name || searchQuery,
      osmType: hit.addresstype || hit.type || '',
    };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Geocodes an address using OpenStreetMap Nominatim with smart fallbacks.
 * Never throws for lookup misses or network failures — returns `{ found: false, ... }`.
 */
export async function geocodeAddress(rawAddress) {
  const cleanAddr = String(rawAddress || '').trim();
  if (!cleanAddr) {
    return {
      found: false,
      precision: 'unresolved',
      latitude: null,
      longitude: null,
      label: '',
      queryUsed: '',
      error: 'Address is empty.',
    };
  }

  const candidates = buildGeocodeCandidates(cleanAddr);
  let lastError = null;

  for (let i = 0; i < candidates.length; i++) {
    const candidate = candidates[i];
    if (i > 0) {
      await sleep(NOMINATIM_MIN_DELAY_MS);
    }

    try {
      const hit = await fetchNominatim(candidate.query);
      if (hit) {
        // Refine precision downward when Nominatim returns only a postcode/region match
        let effectivePrecision = candidate.precision;
        if (hit.osmType === 'postcode' || hit.osmType === 'postal_code') {
          effectivePrecision = 'postal';
        } else if (['suburb', 'neighbourhood', 'quarter', 'village', 'town', 'city_district', 'hamlet'].includes(hit.osmType)) {
          if (effectivePrecision === 'exact' || effectivePrecision === 'street') {
            effectivePrecision = 'locality';
          }
        }

        return {
          found: true,
          precision: effectivePrecision,
          latitude: hit.latitude,
          longitude: hit.longitude,
          label: hit.label,
          queryUsed: candidate.query,
          zoom: getDefaultZoomForPrecision(effectivePrecision),
        };
      }
    } catch (err) {
      lastError = err.name === 'AbortError' ? 'Geocoding request timed out.' : err.message;
      // Stop early on hard timeout/rate-limit to keep admin saves snappy
      if (err.name === 'AbortError' || /429|403/.test(String(err.message))) {
        break;
      }
    }
  }

  return {
    found: false,
    precision: 'unresolved',
    latitude: null,
    longitude: null,
    label: '',
    queryUsed: '',
    error: lastError || 'Could not locate this address automatically.',
  };
}

async function upsertSetting(key, value, group = 'contact') {
  await query(
    `INSERT INTO site_settings (setting_key, setting_value, setting_group)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
    [key, String(value ?? ''), group]
  );
}

async function readCurrentLocationSettings() {
  try {
    const rows = await query(
      `SELECT setting_key, setting_value FROM site_settings
       WHERE setting_key IN (
         'address',
         'office_latitude',
         'office_longitude',
         'office_geocode_precision',
         'office_geocode_label',
         'office_geocoded_address',
         'office_map_zoom'
       )`
    );
    const map = {};
    for (const row of rows || []) {
      map[row.setting_key] = row.setting_value;
    }
    return map;
  } catch {
    return {};
  }
}

/**
 * Synchronizes office map coordinates in `site_settings` whenever an admin
 * updates the address (either from Site Settings or the Contact Page Editor).
 *
 * Guarantees the map pin never silently remains stuck at an old address:
 * - If manual coordinates are supplied (and valid), saves them with precision='manual'.
 * - If address changed (or no matching coordinates exist), runs free Nominatim geocoding.
 * - If geocoding fails, clears stale coordinates and sets precision='unresolved'
 *   so the frontend falls back to a safe "Open in Maps" link instead of a wrong pin.
 */
export async function syncOfficeCoordinates({
  address,
  latitude,
  longitude,
  precision,
  label,
  mapZoom,
  isManual = false,
  forceGeocode = false,
}) {
  const cleanAddress = String(address || '').trim();
  if (!cleanAddress || isDummyAddress(cleanAddress)) {
    return { status: 'skipped', precision: 'unresolved' };
  }

  const current = await readCurrentLocationSettings();
  const manualCoords = isManual ? validateCoordinates(latitude, longitude) : null;

  // Case 1: Admin explicitly supplied manual coordinates (e.g., dragged pin or typed lat/lng)
  if (manualCoords) {
    const zoom = Number.isFinite(parseInt(mapZoom, 10))
      ? Math.min(18, Math.max(4, parseInt(mapZoom, 10)))
      : 16;
    const resolvedLabel = label && String(label).trim() ? String(label).trim() : 'Pinned office location';

    await upsertSetting('office_latitude', manualCoords.latitude);
    await upsertSetting('office_longitude', manualCoords.longitude);
    await upsertSetting('office_geocode_precision', 'manual');
    await upsertSetting('office_geocode_label', resolvedLabel);
    await upsertSetting('office_geocoded_address', cleanAddress);
    await upsertSetting('office_map_zoom', zoom);

    return {
      status: 'manual',
      precision: 'manual',
      latitude: manualCoords.latitude,
      longitude: manualCoords.longitude,
      label: resolvedLabel,
      zoom,
    };
  }

  // Case 2: Address unchanged and valid matching coordinates already exist (unless forceGeocode)
  const existingCoords = validateCoordinates(current.office_latitude, current.office_longitude);
  const addressMatches =
    normalizeAddressForComparison(current.office_geocoded_address) ===
    normalizeAddressForComparison(cleanAddress);

  if (!forceGeocode && existingCoords && addressMatches) {
    return {
      status: 'unchanged',
      precision: current.office_geocode_precision || precision || 'locality',
      latitude: existingCoords.latitude,
      longitude: existingCoords.longitude,
      label: current.office_geocode_label || '',
      zoom: parseInt(current.office_map_zoom, 10) || getDefaultZoomForPrecision(current.office_geocode_precision),
    };
  }

  // Case 3: Address changed or coordinates missing/cleared — auto-geocode for free via Nominatim
  const result = await geocodeAddress(cleanAddress);

  if (result.found) {
    await upsertSetting('office_latitude', result.latitude);
    await upsertSetting('office_longitude', result.longitude);
    await upsertSetting('office_geocode_precision', result.precision);
    await upsertSetting('office_geocode_label', result.label);
    await upsertSetting('office_geocoded_address', cleanAddress);
    await upsertSetting('office_map_zoom', result.zoom);

    return {
      status: 'geocoded',
      precision: result.precision,
      latitude: result.latitude,
      longitude: result.longitude,
      label: result.label,
      zoom: result.zoom,
      queryUsed: result.queryUsed,
    };
  }

  // Lookup failed — clear stale coordinates so the website never shows the old city!
  await upsertSetting('office_latitude', '');
  await upsertSetting('office_longitude', '');
  await upsertSetting('office_geocode_precision', 'unresolved');
  await upsertSetting('office_geocode_label', '');
  await upsertSetting('office_geocoded_address', '');
  await upsertSetting('office_map_zoom', '');

  return {
    status: 'unresolved',
    precision: 'unresolved',
    latitude: null,
    longitude: null,
    label: '',
    error: result.error || 'Could not locate this address automatically.',
  };
}
