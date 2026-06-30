/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Predefined lat/lng for the standard historical milestones to guarantee instant, offline-friendly mapping
const PREDEFINED_COORDINATES: Record<string, { lat: number; lng: number }> = {
  "Sài Gòn": { lat: 10.7716, lng: 106.7067 },
  "Bến Nhà Rồng, Sài Gòn, Việt Nam": { lat: 10.7716, lng: 106.7067 },
  "Mỹ": { lat: 40.7128, lng: -74.0060 },
  "New York & Boston, Mỹ": { lat: 40.7128, lng: -74.0060 },
  "London": { lat: 51.5074, lng: -0.1278 },
  "London, Anh": { lat: 51.5074, lng: -0.1278 },
  "Paris": { lat: 48.8566, lng: 2.3522 },
  "Paris, Pháp": { lat: 48.8566, lng: 2.3522 },
  "Versailles": { lat: 48.8014, lng: 2.1301 },
  "Versailles, Pháp": { lat: 48.8014, lng: 2.1301 },
  "Tours": { lat: 47.3941, lng: 0.6848 },
  "Đại hội Tours, Pháp": { lat: 47.3941, lng: 0.6848 },
  "Moskva": { lat: 55.7558, lng: 37.6173 },
  "Moskva, Liên Xô": { lat: 55.7558, lng: 37.6173 },
  "Quảng Châu": { lat: 23.1291, lng: 113.2644 },
  "Quảng Châu, Trung Quốc": { lat: 23.1291, lng: 113.2644 },
  "Xiêm (Thái Lan)": { lat: 17.4138, lng: 102.7872 },
  "Udon Thani, Thái Lan": { lat: 17.4138, lng: 102.7872 },
  "Hương Cảng": { lat: 22.3193, lng: 114.1694 },
  "Cửu Long, Hương Cảng": { lat: 22.3193, lng: 114.1694 },
  "Cao Bằng": { lat: 22.9806, lng: 106.0372 },
  "Pác Bó, Cao Bằng, Việt Nam": { lat: 22.9806, lng: 106.0372 }
};

/**
 * Resolves coordinates for a given location name.
 * Checks predefined dictionary first, otherwise queries OpenStreetMap's Nominatim Geocoding API.
 */
export async function resolveCoordinates(
  name: string,
  fullLocationName?: string
): Promise<{ lat: number; lng: number }> {
  const cleanName = name ? name.trim() : "";
  const cleanFull = fullLocationName ? fullLocationName.trim() : "";

  // 1. Try predefined dictionary
  if (PREDEFINED_COORDINATES[cleanName]) {
    return PREDEFINED_COORDINATES[cleanName];
  }
  if (cleanFull && PREDEFINED_COORDINATES[cleanFull]) {
    return PREDEFINED_COORDINATES[cleanFull];
  }

  // Fallbacks for common strings
  for (const key of Object.keys(PREDEFINED_COORDINATES)) {
    if (cleanName.toLowerCase().includes(key.toLowerCase()) || 
        key.toLowerCase().includes(cleanName.toLowerCase())) {
      return PREDEFINED_COORDINATES[key];
    }
    if (cleanFull && (cleanFull.toLowerCase().includes(key.toLowerCase()) || 
                      key.toLowerCase().includes(cleanFull.toLowerCase()))) {
      return PREDEFINED_COORDINATES[key];
    }
  }

  // 2. Fetch from OpenStreetMap Nominatim Geocoding API
  const query = cleanFull || cleanName;
  if (!query) {
    return { lat: 10.7716, lng: 106.7067 }; // Default back to Saigon
  }

  try {
    const encodedQuery = encodeURIComponent(query);
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodedQuery}`,
      {
        headers: {
          "Accept-Language": "vi,en;q=0.9",
          "User-Agent": "HCM-Digital-Heritage-Museum-App"
        }
      }
    );
    
    if (response.ok) {
      const data = await response.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        if (!isNaN(lat) && !isNaN(lng)) {
          return { lat, lng };
        }
      }
    }
  } catch (error) {
    console.error("Geocoding failed, falling back to Saigon:", error);
  }

  // Final fallback to Saigon
  return { lat: 10.7716, lng: 106.7067 };
}
