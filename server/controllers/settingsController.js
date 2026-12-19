import { query } from '../config/db.js';
import {
  geocodeAddress,
  syncOfficeCoordinates,
  isDummyAddress,
  validateCoordinates,
} from '../services/geocodingService.js';

const LOCATION_MANAGED_KEYS = new Set([
  'office_latitude',
  'office_longitude',
  'office_geocode_precision',
  'office_geocode_label',
  'office_geocoded_address',
  'office_map_zoom',
  'office_pin_mode',
]);

export const getSettings = async (req, res, next) => {
  try {
    const siteSettings = await query('SELECT * FROM site_settings ORDER BY setting_group ASC, id ASC');
    let contactSettings = null;
    try {
      const rows = await query('SELECT * FROM contact_settings LIMIT 1');
      contactSettings = rows[0] || null;
    } catch {
      // contact_settings table fallback
    }

    const settingsMap = {};
    if (Array.isArray(siteSettings)) {
      siteSettings.forEach((item) => {
        settingsMap[item.setting_key] = item.setting_value;
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        siteSettings: siteSettings || [],
        settingsMap,
        contactSettings,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const geocodeOfficeAddress = async (req, res, next) => {
  try {
    const { address } = req.body || {};
    if (!address || typeof address !== 'string' || !address.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an address to locate.',
      });
    }

    const result = await geocodeAddress(address.trim());
    if (!result.found) {
      return res.status(200).json({
        success: true,
        data: {
          found: false,
          precision: 'unresolved',
          latitude: null,
          longitude: null,
          label: '',
          message: result.error || 'Could not locate this address automatically. You can set the pin manually on the map.',
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Keeps the Contact page `direct_channels` (`REGISTERED OFFICE`) card synced
 * whenever an admin saves the Registered Corporate Address in Site Settings.
 */
async function syncAddressToContactSection(newAddress) {
  if (!newAddress || typeof newAddress !== 'string' || !newAddress.trim() || isDummyAddress(newAddress)) {
    return;
  }
  const cleanAddress = newAddress.trim();
  try {
    const rows = await query(
      `SELECT ps.id, ps.body, ps.items_json
       FROM page_sections ps
       JOIN pages p ON ps.page_id = p.id
       WHERE (p.page_key = 'contact' OR p.slug = '/contact')
         AND ps.section_key IN ('direct_channels', 'contact_info_cards')
       ORDER BY ps.id ASC`
    );
    for (const row of rows || []) {
      let items = [];
      try {
        items = row.items_json ? (typeof row.items_json === 'string' ? JSON.parse(row.items_json) : row.items_json) : [];
      } catch {
        items = [];
      }
      if (!Array.isArray(items)) items = [];

      const officeIdx = items.findIndex((i) =>
        /OFFICE|REGISTERED|ADDRESS|HEADQUARTERS/i.test(i?.channel || i?.title || '')
      );
      if (officeIdx === -1) {
        items.push({
          channel: 'REGISTERED OFFICE',
          title: 'Registered Office',
          value: cleanAddress,
          desc: 'Registered office and official correspondence location.',
          cta_text: 'Vasai (East), Thane',
          cta_url: '#enquiry-form',
        });
      } else {
        items[officeIdx] = {
          ...items[officeIdx],
          value: cleanAddress,
        };
      }

      await query('UPDATE page_sections SET body = ?, items_json = ? WHERE id = ?', [
        cleanAddress,
        JSON.stringify(items),
        row.id,
      ]);
    }
  } catch (err) {
    console.warn('[settingsController] Could not sync address to contact page_sections:', err.message);
  }
}

export const updateSettings = async (req, res, next) => {
  try {
    const settings = req.body;

    if (typeof settings !== 'object' || settings === null) {
      return res.status(400).json({ success: false, message: 'Invalid payload.' });
    }

    for (const [key, val] of Object.entries(settings)) {
      if (LOCATION_MANAGED_KEYS.has(key)) continue;
      const stringValue = typeof val === 'object' ? JSON.stringify(val) : String(val ?? '');
      await query(
        `INSERT INTO site_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, stringValue]
      );
    }

    let mapSync = null;
    if (settings.address) {
      await syncAddressToContactSection(settings.address);
      const isManualPin =
        settings.office_pin_mode === 'manual' &&
        Boolean(validateCoordinates(settings.office_latitude, settings.office_longitude));
      mapSync = await syncOfficeCoordinates({
        address: settings.address,
        latitude: settings.office_latitude,
        longitude: settings.office_longitude,
        label: settings.office_geocode_label,
        mapZoom: settings.office_map_zoom,
        isManual: isManualPin,
        forceGeocode: settings.office_pin_mode === 'force_auto',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Settings updated successfully.',
      mapSync,
    });
  } catch (error) {
    next(error);
  }
};

export const updateContactSettings = async (req, res, next) => {
  try {
    const {
      general_email,
      product_email,
      business_email,
      careers_email,
      safety_email,
      phone,
      address,
      office_hours,
      email,
      business_hours,
    } = req.body;

    const mainEmail = general_email || email || 'info@onecorepharma.in';
    const mainPhone = phone || '8169255034';
    const mainHours = office_hours || business_hours || '10 AM to 7 PM';
    const mainAddress = address || '';

    try {
      await query(
        `INSERT INTO contact_settings (id, email, phone, business_hours)
         VALUES (1, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           email = VALUES(email),
           phone = VALUES(phone),
           business_hours = VALUES(business_hours)`,
        [mainEmail, mainPhone, mainHours]
      );
    } catch (e) {
      console.warn('contact_settings table update fallback:', e.message);
    }

    const pairs = {
      general_email: mainEmail,
      product_email: product_email || mainEmail,
      business_email: business_email || mainEmail,
      careers_email: careers_email || mainEmail,
      safety_email: safety_email || mainEmail,
      contact_email: mainEmail,
      contact_phone: mainPhone,
      phone: mainPhone,
      contact_hours: mainHours,
      office_hours: mainHours,
      address: mainAddress,
    };

    for (const [key, val] of Object.entries(pairs)) {
      await query(
        `INSERT INTO site_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, String(val || '')]
      );
    }

    let mapSync = null;
    if (mainAddress) {
      await syncAddressToContactSection(mainAddress);
      const isManualPin =
        req.body.office_pin_mode === 'manual' &&
        Boolean(validateCoordinates(req.body.office_latitude, req.body.office_longitude));
      mapSync = await syncOfficeCoordinates({
        address: mainAddress,
        latitude: req.body.office_latitude,
        longitude: req.body.office_longitude,
        label: req.body.office_geocode_label,
        mapZoom: req.body.office_map_zoom,
        isManual: isManualPin,
        forceGeocode: req.body.office_pin_mode === 'force_auto',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Contact settings updated successfully.',
      mapSync,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSiteSetting = async (req, res, next) => {
  try {
    const { key } = req.params;
    const { value } = req.body;

    const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value ?? '');

    await query(
      `INSERT INTO site_settings (setting_key, setting_value)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [key, stringValue]
    );

    return res.status(200).json({
      success: true,
      message: `Setting ${key} updated successfully.`,
    });
  } catch (error) {
    next(error);
  }
};

