import { useState, useEffect } from 'react';
import { siteSettings as staticSettings } from '../data/siteSettings';
import { normalizeAddressKey, parseValidCoordinates } from '../utils/mapLinks';

export function useSettings() {
  const [contact, setContact] = useState(staticSettings.contact);
  const [siteSettings, setSiteSettings] = useState({
    company_name: staticSettings.company_name,
    footer_tagline: staticSettings.footer_tagline,
    copyright_text: staticSettings.copyright_text,
    contact_email: staticSettings.contact.general_email,
    contact_phone: staticSettings.contact.phone,
    contact_hours: staticSettings.contact.office_hours,
    primary_cta_text: staticSettings.primary_cta_text,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const result = await res.json();

        if (isMounted && result.success && result.data) {
          const map = result.data.settingsMap || {};
          if (Array.isArray(result.data.siteSettings)) {
            result.data.siteSettings.forEach((s) => {
              map[s.setting_key] = s.setting_value;
            });
          }

          const apiContact = result.data.contactSettings || {};
          const resolvedAddress =
            map.address &&
            !/industrial area,\s*hyderabad|bio-innovation park|corporate headquarters,\s*mumbai/i.test(map.address)
              ? map.address
              : staticSettings.contact.address;

          const hasSavedCoordsKey =
            Object.prototype.hasOwnProperty.call(map, 'office_latitude') ||
            Object.prototype.hasOwnProperty.call(map, 'office_geocode_precision');
          const apiCoords = parseValidCoordinates(map.office_latitude, map.office_longitude);
          const apiPrecision = map.office_geocode_precision || '';
          const isStaticAddress =
            normalizeAddressKey(resolvedAddress) === normalizeAddressKey(staticSettings.contact.address);

          let resolvedLocation = {
            office_latitude: null,
            office_longitude: null,
            office_geocode_precision: 'unresolved',
            office_geocode_label: '',
            office_geocoded_address: '',
            office_map_zoom: 14,
          };

          if (hasSavedCoordsKey) {
            resolvedLocation = {
              office_latitude: apiCoords ? apiCoords.latitude : null,
              office_longitude: apiCoords ? apiCoords.longitude : null,
              office_geocode_precision: apiPrecision || (apiCoords ? 'locality' : 'unresolved'),
              office_geocode_label: map.office_geocode_label || '',
              office_geocoded_address: map.office_geocoded_address || '',
              office_map_zoom: parseInt(map.office_map_zoom, 10) || 14,
            };
          } else if (isStaticAddress) {
            resolvedLocation = {
              office_latitude: staticSettings.contact.office_latitude,
              office_longitude: staticSettings.contact.office_longitude,
              office_geocode_precision: staticSettings.contact.office_geocode_precision,
              office_geocode_label: staticSettings.contact.office_geocode_label,
              office_geocoded_address: staticSettings.contact.office_geocoded_address,
              office_map_zoom: staticSettings.contact.office_map_zoom,
            };
          }

          setContact({
            ...staticSettings.contact,
            general_email: map.general_email || map.contact_email || apiContact.email || staticSettings.contact.general_email,
            product_email: map.product_email || map.contact_email || apiContact.email || staticSettings.contact.product_email,
            business_email: map.business_email || map.contact_email || apiContact.email || staticSettings.contact.business_email,
            careers_email: map.careers_email || map.contact_email || apiContact.email || staticSettings.contact.careers_email,
            safety_email: map.safety_email || map.contact_email || apiContact.email || staticSettings.contact.safety_email,
            phone: map.phone || map.contact_phone || apiContact.phone || staticSettings.contact.phone,
            office_hours: map.office_hours || map.contact_hours || apiContact.business_hours || staticSettings.contact.office_hours,
            address: resolvedAddress,
            ...resolvedLocation,
          });

          setSiteSettings({
            company_name: map.company_name || staticSettings.company_name,
            footer_tagline: map.footer_tagline || staticSettings.footer_tagline,
            copyright_text: map.copyright_text || staticSettings.copyright_text,
            contact_email: map.contact_email || map.general_email || apiContact.email || staticSettings.contact.general_email,
            contact_phone: map.contact_phone || map.phone || apiContact.phone || staticSettings.contact.phone,
            primary_cta_text: map.primary_cta_text || staticSettings.primary_cta_text,
            cookie_banner_enabled: map.cookie_banner_enabled !== undefined ? map.cookie_banner_enabled : 'true',
            cookie_banner_title: map.cookie_banner_title || 'Cookie & Privacy Preferences',
            cookie_banner_desc: map.cookie_banner_desc || 'Onecore Pharma uses cookies to ensure website security, analyze site usage, and support our clinical and corporate communications in accordance with our Privacy Policy.',
            cookie_privacy_url: map.cookie_privacy_url || '/privacy',
            google_analytics_id: map.google_analytics_id || '',
          });
        }
      } catch {
        // Keep static fallback
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  return { contact, siteSettings, loading };
}
