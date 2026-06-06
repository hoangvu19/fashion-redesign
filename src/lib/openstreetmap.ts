export type OSMSearchResult = {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  type: string;
  class: string;
  address?: {
    country?: string;
    state?: string;
    city?: string;
    town?: string;
    village?: string;
  };
};

export type MapCenter = {
  lat: number;
  lon: number;
  zoom: number;
};

export type MapPoint = {
  x: number;
  y: number;
};

export function searchOpenStreetMap(query: string) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=6&addressdetails=1&accept-language=vi`;
  return fetch(url).then(async (response) => {
    if (!response.ok) {
      throw new Error('Không tìm được địa điểm');
    }
    return (await response.json()) as OSMSearchResult[];
  });
}

export function latLonToTile(lat: number, lon: number, zoom: number) {
  const latRad = (lat * Math.PI) / 180;
  const n = 2 ** zoom;
  const x = Math.floor(((lon + 180) / 360) * n);
  const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);
  return { x, y };
}

export function latLonToWorld(lat: number, lon: number, zoom: number): MapPoint {
  const latRad = (lat * Math.PI) / 180;
  const scale = 2 ** zoom;
  return {
    x: ((lon + 180) / 360) * scale,
    y: ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * scale,
  };
}

export function worldToLatLon(x: number, y: number, zoom: number) {
  const scale = 2 ** zoom;
  const lon = (x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / scale;
  const lat = (180 / Math.PI) * Math.atan(Math.sinh(n));
  return { lat, lon };
}

export function latLonToPixel(lat: number, lon: number, center: MapCenter, frameSize = 768): MapPoint {
  const centerPoint = latLonToWorld(center.lat, center.lon, center.zoom);
  const point = latLonToWorld(lat, lon, center.zoom);
  const tileSize = 256;
  return {
    x: (point.x - centerPoint.x) * tileSize + frameSize / 2,
    y: (point.y - centerPoint.y) * tileSize + frameSize / 2,
  };
}

export function tileToLon(x: number, zoom: number) {
  return (x / 2 ** zoom) * 360 - 180;
}

export function tileToLat(y: number, zoom: number) {
  const n = Math.PI - (2 * Math.PI * y) / 2 ** zoom;
  return (180 / Math.PI) * Math.atan(Math.sinh(n));
}

export function tileUrl(subdomain: string, x: number, y: number, zoom: number) {
  return `https://${subdomain}.tile.openstreetmap.org/${zoom}/${x}/${y}.png`;
}

export function clampZoom(zoom: number) {
  return Math.max(3, Math.min(18, zoom));
}

export type OSMRouteResult = {
  distanceMeters: number;
  durationSeconds: number;
  coordinates: Array<[number, number]>;
};

export async function fetchOsrmRoute(from: { lat: number; lon: number }, to: { lat: number; lon: number }) {
  const url = `https://router.project-osrm.org/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=full&geometries=geojson`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Không thể tải đường đi thực từ OSRM');
  }

  const data = (await response.json()) as {
    routes?: Array<{
      distance: number;
      duration: number;
      geometry?: { coordinates: Array<[number, number]> };
    }>;
  };

  const route = data.routes?.[0];
  if (!route || !route.geometry?.coordinates) {
    throw new Error('OSRM không trả về tuyến đường hợp lệ');
  }

  return {
    distanceMeters: route.distance,
    durationSeconds: route.duration,
    coordinates: route.geometry.coordinates,
  } satisfies OSMRouteResult;
}
