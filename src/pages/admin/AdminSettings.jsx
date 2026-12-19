import React, { useState, useEffect } from 'react';
import {
  Settings,
  Mail,
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  Save,
  CheckCircle2,
  X,
  Globe,
  Image as ImageIcon,
  FileText,
  Crosshair,
  RotateCcw,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { AdminCard } from '../../components/admin/AdminCard';
import MediaSelectorModal from '../../components/admin/MediaSelectorModal';
import OfficeLocationMap from '../../components/OfficeLocationMap';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { parseValidCoordinates, normalizeAddressKey, buildGoogleMapsUrl } from '../../utils/mapLinks';

export default function AdminSettings() {
  const { token, isAdmin } = useAdminAuth();
  const [formData, setFormData] = useState({
    site_name: 'Onecore Pharma',
    company_name: 'Onecore Pharma Pvt. Ltd.',
    logo_url: '/assets/onecore-logo.png',
    favicon_url: '/assets/favicon.png',
    footer_tagline: 'Healthcare centered on people.',
    copyright_text: '© 2026 Onecore Pharma Pvt. Ltd.',
    general_email: 'info@onecorepharma.in',
    product_email: 'info@onecorepharma.in',
    business_email: 'info@onecorepharma.in',
    careers_email: 'info@onecorepharma.in',
    safety_email: 'info@onecorepharma.in',
    phone: '8169255034',
    address: '111/A, Part A, Kushal Mangal Industrial Estate, Survey No. 16, Tungareshwar Phata, Sativali, Vasai (East), Thane - 401208, Maharashtra',
    office_latitude: '19.4130425',
    office_longitude: '72.8820803',
    office_geocode_precision: 'locality',
    office_geocode_label: 'Sativali, Tungareshwar Road, Vasai-Virar, Maharashtra 401208, India',
    office_geocoded_address: '111/A, Part A, Kushal Mangal Industrial Estate, Survey No. 16, Tungareshwar Phata, Sativali, Vasai (East), Thane - 401208, Maharashtra',
    office_map_zoom: '14',
    office_pin_mode: 'auto',
    office_hours: '10 AM - 7 PM',
    default_seo_title: 'Onecore Pharma — Purposeful Formulations, Dependable Quality',
    default_seo_desc: 'Onecore Pharma is a modern pharmaceutical company developing purposeful formulations and healthcare solutions centered on patients and healthcare professionals.',
    cookie_banner_enabled: 'true',
    cookie_banner_title: 'Cookie & Privacy Preferences',
    cookie_banner_desc: 'Onecore Pharma uses cookies to ensure website security, analyze site usage, and support our clinical and corporate communications in accordance with our Privacy Policy.',
    cookie_privacy_url: '/privacy',
    google_analytics_id: '',
    social_linkedin: '',
    social_instagram: '',
    social_facebook: '',
    social_twitter: '',
    social_youtube: '',
    social_other_urls: '',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [mapFeedback, setMapFeedback] = useState(null);
  const [notification, setNotification] = useState(null);
  const [mediaCb, setMediaCb] = useState(null);

  useEffect(() => {
    document.title = 'Site & Contact Settings | Onecore Admin';
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings');
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.data) {
            const map = data.data.settingsMap || {};
            if (Array.isArray(data.data.siteSettings)) {
              data.data.siteSettings.forEach((s) => {
                map[s.setting_key] = s.setting_value;
              });
            }
            const apiContact = data.data.contactSettings || {};

            const hasMapKeys =
              Object.prototype.hasOwnProperty.call(map, 'office_latitude') ||
              Object.prototype.hasOwnProperty.call(map, 'office_geocode_precision');

            setFormData((prev) => ({
              ...prev,
              ...map,
              address:
                map.address && !/bio-innovation park|corporate headquarters,\s*mumbai|industrial area,\s*hyderabad/i.test(map.address)
                  ? map.address
                  : prev.address,
              office_latitude: hasMapKeys ? (map.office_latitude || '') : prev.office_latitude,
              office_longitude: hasMapKeys ? (map.office_longitude || '') : prev.office_longitude,
              office_geocode_precision: hasMapKeys ? (map.office_geocode_precision || 'unresolved') : prev.office_geocode_precision,
              office_geocode_label: hasMapKeys ? (map.office_geocode_label || '') : prev.office_geocode_label,
              office_geocoded_address: hasMapKeys ? (map.office_geocoded_address || '') : prev.office_geocoded_address,
              office_map_zoom: hasMapKeys ? (map.office_map_zoom || '14') : prev.office_map_zoom,
              office_pin_mode: map.office_geocode_precision === 'manual' ? 'manual' : 'auto',
              general_email: map.general_email || map.contact_email || apiContact.email || prev.general_email,
              phone: map.phone || map.contact_phone || apiContact.phone || prev.phone,
              office_hours: map.office_hours || map.contact_hours || apiContact.business_hours || prev.office_hours,
            }));
          }
        }
      } catch {
        // Keep defaults
      }
    };
    fetchSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin) {
      setNotification({ type: 'error', message: 'Only Admin or Super Admin can modify site settings.' });
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/settings/bulk', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        const result = await res.json().catch(() => ({}));
        const mapSync = result.mapSync;
        if (mapSync) {
          if (mapSync.status === 'geocoded' || mapSync.status === 'manual' || mapSync.status === 'unchanged') {
            setFormData((prev) => ({
              ...prev,
              office_latitude: mapSync.latitude != null ? String(mapSync.latitude) : '',
              office_longitude: mapSync.longitude != null ? String(mapSync.longitude) : '',
              office_geocode_precision: mapSync.precision || prev.office_geocode_precision,
              office_geocode_label: mapSync.label || prev.office_geocode_label,
              office_geocoded_address: prev.address,
              office_map_zoom: mapSync.zoom ? String(mapSync.zoom) : prev.office_map_zoom,
              office_pin_mode: mapSync.precision === 'manual' ? 'manual' : 'auto',
            }));
          } else if (mapSync.status === 'unresolved') {
            setFormData((prev) => ({
              ...prev,
              office_latitude: '',
              office_longitude: '',
              office_geocode_precision: 'unresolved',
              office_geocode_label: '',
              office_geocoded_address: '',
              office_pin_mode: 'auto',
            }));
          }
        }

        const isUnresolved = mapSync?.status === 'unresolved';
        setNotification({
          type: isUnresolved ? 'warning' : 'success',
          message: isUnresolved
            ? 'Settings saved, but automatic map lookup could not locate this address. Drag/paste exact coordinates below so the Contact map pin updates.'
            : mapSync?.status === 'geocoded'
            ? `Settings saved and map pin re-located (${mapSync.precision} match).`
            : mapSync?.status === 'manual'
            ? 'Settings saved with your exact manual map pin.'
            : 'Site and Contact settings saved to MySQL database successfully.',
        });
      } else {
        const errData = await res.json();
        setNotification({ type: 'error', message: errData.message || 'Failed to update settings.' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.message });
    } finally {
      setIsSaving(false);
      setTimeout(() => setNotification(null), 4000);
    }
  };

  const set = (key) => (e) => setFormData((prev) => ({ ...prev, [key]: e.target.value }));

  const handleAddressChange = (e) => {
    const nextAddress = e.target.value;
    setFormData((prev) => ({
      ...prev,
      address: nextAddress,
      office_pin_mode:
        normalizeAddressKey(nextAddress) === normalizeAddressKey(prev.office_geocoded_address)
          ? prev.office_pin_mode
          : 'auto',
    }));
    setMapFeedback(null);
  };

  const handleAutoLocate = async () => {
    if (!formData.address || !formData.address.trim()) {
      setMapFeedback({ type: 'error', message: 'Enter an office address first.' });
      return;
    }
    setIsLocating(true);
    setMapFeedback(null);
    try {
      const res = await fetch('/api/settings/geocode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ address: formData.address.trim() }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || 'Geocoding failed.');
      }
      if (result.data?.found) {
        setFormData((prev) => ({
          ...prev,
          office_latitude: String(result.data.latitude),
          office_longitude: String(result.data.longitude),
          office_geocode_precision: result.data.precision,
          office_geocode_label: result.data.label || '',
          office_geocoded_address: prev.address.trim(),
          office_map_zoom: String(result.data.zoom || 14),
          office_pin_mode: 'force_auto',
        }));
        setMapFeedback({
          type: result.data.precision === 'exact' || result.data.precision === 'street' ? 'success' : 'info',
          message: `Located (${result.data.precision} match): ${result.data.label}. Drag the pin to fine-tune, then click Save Site Settings.`,
        });
      } else {
        setFormData((prev) => ({
          ...prev,
          office_latitude: '',
          office_longitude: '',
          office_geocode_precision: 'unresolved',
          office_geocode_label: '',
          office_geocoded_address: '',
          office_pin_mode: 'auto',
        }));
        setMapFeedback({
          type: 'error',
          message: result.data?.message || 'Could not find this address automatically. Enter Latitude & Longitude manually.',
        });
      }
    } catch (err) {
      setMapFeedback({ type: 'error', message: err.message || 'Could not reach geocoding service.' });
    } finally {
      setIsLocating(false);
    }
  };

  const handlePinMove = ({ latitude, longitude }) => {
    setFormData((prev) => ({
      ...prev,
      office_latitude: String(latitude),
      office_longitude: String(longitude),
      office_geocode_precision: 'manual',
      office_geocode_label: 'Custom pinned office location',
      office_geocoded_address: prev.address,
      office_map_zoom: prev.office_map_zoom || '16',
      office_pin_mode: 'manual',
    }));
    setMapFeedback({
      type: 'success',
      message: `Manual pin updated to ${latitude}, ${longitude}. Click Save Site Settings to publish.`,
    });
  };

  const handleManualCoordInput = (field) => (e) => {
    const val = e.target.value;
    setFormData((prev) => {
      const next = { ...prev, [field]: val };
      if (parseValidCoordinates(next.office_latitude, next.office_longitude)) {
        next.office_geocode_precision = 'manual';
        next.office_geocode_label = 'Custom pinned office location';
        next.office_geocoded_address = prev.address;
        next.office_pin_mode = 'manual';
      }
      return next;
    });
  };

  const previewCoords = parseValidCoordinates(formData.office_latitude, formData.office_longitude);
  const addressChangedSinceGeocode =
    normalizeAddressKey(formData.address) !== normalizeAddressKey(formData.office_geocoded_address);
  const effectivePreviewPrecision = addressChangedSinceGeocode
    ? 'stale'
    : formData.office_geocode_precision || 'locality';

  return (
    <AdminLayout
      title="Site Settings & Contact Configuration"
      subtitle="Corporate identity, global email routing, corporate phone numbers, and footer information"
    >
      {notification && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between text-xs ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : notification.type === 'warning'
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: General Corporate Details */}
        <AdminCard
          title="Corporate Identity & Global Brand"
          subtitle="Legal company name, website brand name, logo and favicon"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Site Name / Brand
              </label>
              <input
                type="text"
                value={formData.site_name}
                onChange={set('site_name')}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Full Legal Entity Name
              </label>
              <input
                type="text"
                value={formData.company_name}
                onChange={set('company_name')}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Logo Image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.logo_url}
                  onChange={set('logo_url')}
                  className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
                />
                <button
                  type="button"
                  onClick={() => setMediaCb(() => (url) => setFormData((p) => ({ ...p, logo_url: url })))}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg text-xs font-semibold text-slate-700"
                >
                  <ImageIcon size={13} />
                </button>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Footer Tagline
              </label>
              <input
                type="text"
                value={formData.footer_tagline}
                onChange={set('footer_tagline')}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Copyright Notice
              </label>
              <input
                type="text"
                value={formData.copyright_text}
                onChange={set('copyright_text')}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>
          </div>
        </AdminCard>

        {/* Section 2: Contact Numbers & Office Hours */}
        <AdminCard
          title="Direct Contact Channels & Headquarters"
          subtitle="Customer desk, telephone, office hours, and physical corporate address"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                General Information Email
              </label>
              <input
                type="email"
                value={formData.general_email}
                onChange={set('general_email')}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Corporate Telephone
              </label>
              <input
                type="text"
                value={formData.phone}
                onChange={set('phone')}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Operating Business Hours
              </label>
              <input
                type="text"
                value={formData.office_hours}
                onChange={set('office_hours')}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Registered Corporate Address
              </label>
              <textarea
                rows={2}
                value={formData.address}
                onChange={handleAddressChange}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75] resize-y"
              />
            </div>

            {/* Free Map Pin Preview & Geocoding Sync */}
            <div className="md:col-span-3 p-4 rounded-xl border border-[#D52B1E]/20 bg-[#FFF9F9] space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                    <MapPin size={14} className="text-[#D52B1E]" />
                    <span>Contact Page Map Pin (Free OpenStreetMap)</span>
                  </span>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Saving a new address automatically re-locates the map pin via free OpenStreetMap Nominatim. Drag or click the map below to fine-tune the exact gate location.
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${
                    addressChangedSinceGeocode
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : effectivePreviewPrecision === 'manual' || effectivePreviewPrecision === 'exact'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : effectivePreviewPrecision === 'unresolved'
                      ? 'bg-rose-50 border-rose-300 text-rose-800'
                      : 'bg-white border-[#D52B1E]/30 text-[#B52015]'
                  }`}
                >
                  {addressChangedSinceGeocode
                    ? 'Pending Re-locate'
                    : effectivePreviewPrecision === 'manual'
                    ? 'Manual Exact Pin'
                    : effectivePreviewPrecision === 'exact'
                    ? 'Exact Match'
                    : effectivePreviewPrecision === 'street'
                    ? 'Street Match'
                    : effectivePreviewPrecision === 'locality'
                    ? 'Approx. Locality'
                    : effectivePreviewPrecision === 'postal'
                    ? 'Approx. Postal Area'
                    : 'Not Located'}
                </span>
              </div>

              {addressChangedSinceGeocode && (
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                  <AlertTriangle size={14} className="shrink-0 mt-0.5 text-amber-700" />
                  <span>
                    Address changed since last map lookup. Click <strong>Auto-Locate from Address</strong> to preview now, or click <strong>Save Site Settings</strong> to update automatically (if lookup fails, the Contact page hides the stale pin safely).
                  </span>
                </div>
              )}

              {mapFeedback && (
                <div
                  className={`p-2.5 rounded-lg border text-[11px] ${
                    mapFeedback.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : mapFeedback.type === 'info'
                      ? 'bg-sky-50 border-sky-200 text-sky-900'
                      : 'bg-rose-50 border-rose-200 text-rose-800'
                  }`}
                >
                  {mapFeedback.message}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Interactive Admin Map Preview */}
                <div className="lg:col-span-7 h-[220px] rounded-xl overflow-hidden border border-[#D52B1E]/25 bg-white">
                  <OfficeLocationMap
                    latitude={previewCoords && !addressChangedSinceGeocode ? previewCoords.latitude : null}
                    longitude={previewCoords && !addressChangedSinceGeocode ? previewCoords.longitude : null}
                    address={formData.address}
                    precision={effectivePreviewPrecision}
                    label={formData.office_geocode_label}
                    zoom={parseInt(formData.office_map_zoom, 10) || 14}
                    draggablePin={Boolean(previewCoords && !addressChangedSinceGeocode)}
                    onPinMove={handlePinMove}
                    isApproximate={
                      effectivePreviewPrecision === 'locality' || effectivePreviewPrecision === 'postal'
                    }
                    className="w-full h-full"
                  />
                </div>

                {/* Controls & Optional Exact Lat/Lng Override */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-3">
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1">
                          Latitude
                        </label>
                        <input
                          type="number"
                          step="any"
                          min="-90"
                          max="90"
                          value={formData.office_latitude}
                          onChange={handleManualCoordInput('office_latitude')}
                          placeholder="e.g. 19.41304"
                          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-900 focus:outline-none focus:border-[#D52B1E] focus:ring-1 focus:ring-[#D52B1E]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1">
                          Longitude
                        </label>
                        <input
                          type="number"
                          step="any"
                          min="-180"
                          max="180"
                          value={formData.office_longitude}
                          onChange={handleManualCoordInput('office_longitude')}
                          placeholder="e.g. 72.88208"
                          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-900 focus:outline-none focus:border-[#D52B1E] focus:ring-1 focus:ring-[#D52B1E]"
                        />
                      </div>
                    </div>

                    {formData.office_geocode_label && !addressChangedSinceGeocode && (
                      <p className="text-[11px] text-slate-600 leading-snug">
                        <strong className="text-slate-800">Resolved:</strong> {formData.office_geocode_label}
                      </p>
                    )}

                    <p className="text-[10px] text-slate-500 leading-snug">
                      Tip: Right-click your building on Google Maps to copy exact coordinates and paste them above — 100% free, zero API key.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAutoLocate}
                      disabled={isLocating}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D52B1E] hover:bg-[#B52015] text-white text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      {isLocating ? (
                        <>
                          <Loader2 size={13} className="animate-spin" />
                          <span>Locating...</span>
                        </>
                      ) : (
                        <>
                          <Crosshair size={13} />
                          <span>Auto-Locate</span>
                        </>
                      )}
                    </button>

                    {formData.office_geocode_precision === 'manual' && (
                      <button
                        type="button"
                        onClick={handleAutoLocate}
                        disabled={isLocating}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
                      >
                        <RotateCcw size={12} />
                        <span>Reset to Auto</span>
                      </button>
                    )}

                    <a
                      href={buildGoogleMapsUrl({
                        address: formData.address,
                        latitude: previewCoords?.latitude,
                        longitude: previewCoords?.longitude,
                        precision: effectivePreviewPrecision,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#B52015] hover:underline"
                    >
                      <span>Check in Maps</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </AdminCard>

        {/* Section 3: Departmental Email Inboxes */}
        <AdminCard
          title="Departmental Inboxes & Medical Affairs"
          subtitle="Specific email addresses for commercial, careers, and pharmacovigilance"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Product Information Inbox
              </label>
              <input
                type="email"
                value={formData.product_email}
                onChange={set('product_email')}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Business & Distribution Inbox
              </label>
              <input
                type="email"
                value={formData.business_email}
                onChange={set('business_email')}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Careers & HR Inbox
              </label>
              <input
                type="email"
                value={formData.careers_email}
                onChange={set('careers_email')}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Pharmacovigilance & Safety Inbox
              </label>
              <input
                type="email"
                value={formData.safety_email}
                onChange={set('safety_email')}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>
          </div>
        </AdminCard>

        {/* Section 4: Cookie Consent & Privacy Compliance */}
        <AdminCard
          title="Cookie Consent & Privacy Compliance"
          subtitle="Manage website cookie banners, DPDP Act consent requirements, and Google Analytics tracking"
        >
          <div className="space-y-4">
            {/* Enable/Disable Banner Switch */}
            <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
              <div>
                <span className="text-xs font-semibold text-slate-800 block">
                  Enable Cookie Consent Banner
                </span>
                <span className="text-[11px] text-slate-500 block pt-0.5">
                  Display floating banner on first visit and enable user granular cookie preferences
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.cookie_banner_enabled === 'true' || formData.cookie_banner_enabled === true}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      cookie_banner_enabled: e.target.checked ? 'true' : 'false',
                    }))
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0D5C75]"></div>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                  Banner Heading
                </label>
                <input
                  type="text"
                  value={formData.cookie_banner_title}
                  onChange={set('cookie_banner_title')}
                  placeholder="Cookie & Privacy Preferences"
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                  Privacy Policy Link URL
                </label>
                <input
                  type="text"
                  value={formData.cookie_privacy_url}
                  onChange={set('cookie_privacy_url')}
                  placeholder="/privacy"
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                  Banner Notice Text
                </label>
                <textarea
                  rows={2}
                  value={formData.cookie_banner_desc}
                  onChange={set('cookie_banner_desc')}
                  placeholder="Explain why cookies are used..."
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75] resize-y"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                  Google Analytics 4 Measurement ID (Optional)
                </label>
                <input
                  type="text"
                  value={formData.google_analytics_id}
                  onChange={set('google_analytics_id')}
                  placeholder="e.g. G-XXXXXXXXXX"
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
                />
                <p className="text-[11px] text-slate-500 mt-1 italic">
                  Privacy Safe: Tracking will only initialize if the visitor explicitly accepts Analytics Cookies.
                </p>
              </div>
            </div>
          </div>
        </AdminCard>

        {/* Section 5: Official Social Profiles & Entity Links (Schema.org sameAs) */}
        <AdminCard
          title="Official Social Profiles & Entity Links (Schema.org sameAs)"
          subtitle="Verified external business profiles used in Organization JSON-LD structured data for AI agents and search engines"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                LinkedIn Company URL
              </label>
              <input
                type="url"
                value={formData.social_linkedin}
                onChange={set('social_linkedin')}
                placeholder="https://www.linkedin.com/company/..."
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Instagram Profile URL
              </label>
              <input
                type="url"
                value={formData.social_instagram}
                onChange={set('social_instagram')}
                placeholder="https://www.instagram.com/..."
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Facebook Page URL
              </label>
              <input
                type="url"
                value={formData.social_facebook}
                onChange={set('social_facebook')}
                placeholder="https://www.facebook.com/..."
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                X (Twitter) Profile URL
              </label>
              <input
                type="url"
                value={formData.social_twitter}
                onChange={set('social_twitter')}
                placeholder="https://x.com/..."
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                YouTube Channel URL
              </label>
              <input
                type="url"
                value={formData.social_youtube}
                onChange={set('social_youtube')}
                placeholder="https://www.youtube.com/@..."
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-medium mb-1.5">
                Additional Verified Profile / Directory URLs
              </label>
              <input
                type="text"
                value={formData.social_other_urls}
                onChange={set('social_other_urls')}
                placeholder="Comma-separated HTTPS URLs (e.g. Crunchbase, Wikidata)"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0D5C75] focus:ring-1 focus:ring-[#0D5C75]"
              />
            </div>

            <div className="md:col-span-2">
              <p className="text-[11px] text-slate-500 italic">
                Leave blank until verified URLs are available. Valid HTTPS URLs saved here are automatically published in the Organization <code className="font-mono text-[10px] bg-slate-100 px-1 py-0.5 rounded">sameAs</code> JSON-LD property.
              </p>
            </div>
          </div>
        </AdminCard>

        {/* Submit Bar */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#1B365D] hover:bg-[#152a48] text-white rounded-lg text-xs font-semibold tracking-wide transition-all shadow-xs disabled:opacity-50"
          >
            <Save size={14} />
            <span>{isSaving ? 'Saving to Database...' : 'Save Site Settings'}</span>
          </button>
        </div>
      </form>

      <MediaSelectorModal
        isOpen={!!mediaCb}
        onClose={() => setMediaCb(null)}
        onSelect={(url) => {
          if (mediaCb) mediaCb(url);
          setMediaCb(null);
        }}
      />
    </AdminLayout>
  );
}
