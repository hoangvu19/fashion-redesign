import { useEffect, useMemo, useRef, useState } from 'react';
import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import { Clock3, LocateFixed, MapPin, Package, Route, Search, Satellite, Store, Truck, RotateCcw } from 'lucide-react';

declare global {
  interface Window {
    google: any;
  }
}

type VendorSpot = { name: string; lat: number; lng: number; city: string };
type MapPoint = { lat: number; lng: number };
type Suggestion = { place_id: string; description: string };
type RouteStats = { distanceKm: number; durationMinutes: number };

const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ?? '';
const DEFAULT_CENTER: MapPoint = { lat: 10.7769, lng: 106.7009 };
const DEFAULT_VENDOR_NAME = 'Mono Wear';

const vendorSpots: VendorSpot[] = [
  { name: 'Summer Lab', city: 'Đà Nẵng', lat: 16.0544, lng: 108.2022 },
  { name: 'Studio 21', city: 'Hà Nội', lat: 21.0285, lng: 105.8542 },
  { name: 'Mono Wear', city: 'TP.HCM', lat: 10.7769, lng: 106.7009 },
];

function toRad(v: number) { return (v * Math.PI) / 180; }
function haversineKm(a: MapPoint, b: MapPoint) {
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const x = Math.sin(dLat/2)**2 + Math.sin(dLng/2)**2 * Math.cos(lat1) * Math.cos(lat2);
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}
function formatDistance(km: number) { return km < 1 ? `${Math.round(km*1000)} m` : `${km.toFixed(1)} km`; }
function formatDuration(minutes: number) { return minutes < 60 ? `${Math.round(minutes)} phút` : `${Math.floor(minutes / 60)} giờ ${Math.round(minutes % 60)} phút`; }
function estimateShippingFee(km: number) { return Math.max(12000, Math.round(km * 5000)); }
function estimateDeliveryTime(km: number) { const m = Math.max(18, Math.round(km)*4 + 14); return m < 60 ? `${m} phút` : `${Math.floor(m/60)} giờ ${m%60} phút`; }

function buildPin(color = '#0f766e'){
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M24 45s12-12.1 12-24a12 12 0 1 0-24 0c0 11.9 12 24 12 24Z" fill="${color}"/><path d="M16 19h16v9H16z" fill="#fff"/></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const SHOP_PIN = buildPin('#0f766e');
const CUSTOMER_PIN = buildPin('#2563eb');

function ReadOnlyMap({ready, center, zoom, markers, route, ariaLabel}:{
  ready:boolean; center:MapPoint; zoom:number; markers:Array<{position:MapPoint,title:string,kind:'shop'|'customer'}>; route:any | null; ariaLabel:string;
}){
  const ref = useRef<HTMLDivElement|null>(null);
  const mapRef = useRef<any>(null);
  const dirRef = useRef<any>(null);
  const markerRefs = useRef<any[]>([]);

  useEffect(()=>{
    if(!ready || !ref.current || mapRef.current) return;
    mapRef.current = new window.google.maps.Map(ref.current, {
      center, zoom,
      disableDefaultUI:true, draggable:false, scrollwheel:false, gestureHandling:'none', clickableIcons:false
    });
    dirRef.current = new window.google.maps.DirectionsRenderer({map:mapRef.current, suppressMarkers:true, draggable:false, polylineOptions:{strokeColor:'#0ea5e9', strokeWeight:5}});
  },[ready]);

  useEffect(()=>{ if(mapRef.current){ mapRef.current.setCenter(center); mapRef.current.setZoom(zoom); } },[center,zoom]);

  useEffect(()=>{
    markerRefs.current.forEach(m=>m.setMap(null)); markerRefs.current = [];
    if(!mapRef.current) return;
    markerRefs.current = markers.map(m=> new window.google.maps.Marker({map:mapRef.current, position:m.position, title:m.title, clickable:false, draggable:false, icon:{url:m.kind==='shop'?SHOP_PIN:CUSTOMER_PIN, scaledSize:new window.google.maps.Size(36,36)}}));
  },[markers]);

  useEffect(()=>{ if(dirRef.current) dirRef.current.setDirections(route ?? null); },[route]);

  return <div className="google-map-frame"><div ref={ref} className="google-map-canvas" aria-label={ariaLabel} />{!ready && <div className="google-map-empty"><strong>Google Maps chưa sẵn sàng</strong><span>Thêm VITE_GOOGLE_MAPS_API_KEY để bật.</span></div>}</div>;
}

export function MapsPage(){
  const [ready,setReady]=useState(false);
  const [mapError,setMapError]=useState<string|null>(null);
  const [query,setQuery]=useState('');
  const [suggestions,setSuggestions]=useState<Suggestion[]>([]);
  const [selectedPlace,setSelectedPlace]=useState<MapPoint|null>(null);
  const [selectedLabel,setSelectedLabel]=useState('');
  const [userLoc,setUserLoc]=useState<MapPoint|null>(null);
  const [center,setCenter]=useState<MapPoint>(DEFAULT_CENTER);
  const [zoom,setZoom]=useState(13);
  const [selectedVendor,setSelectedVendor]=useState(DEFAULT_VENDOR_NAME);
  const [vendorRoutes,setVendorRoutes]=useState<Record<string,RouteStats>>({});
  const [route,setRoute]=useState<any|null>(null);
  const autocompleteRef = useRef<any>(null);
  const geocoderRef = useRef<any>(null);
  const matrixRef = useRef<any>(null);
  const directionsRef = useRef<any>(null);

  useEffect(()=>{
    if(!GOOGLE_MAPS_API_KEY){ setMapError('Thiếu VITE_GOOGLE_MAPS_API_KEY.'); return; }
    setOptions({ key: GOOGLE_MAPS_API_KEY, v: 'weekly' });
    Promise.all([importLibrary('maps'), importLibrary('places')])
      .then(() => {
        setReady(true);
        autocompleteRef.current = new window.google.maps.places.AutocompleteService();
        geocoderRef.current = new window.google.maps.Geocoder();
        matrixRef.current = new window.google.maps.DistanceMatrixService();
        directionsRef.current = new window.google.maps.DirectionsService();
      })
      .catch((err: unknown) => setMapError(err instanceof Error ? err.message : String(err)));
  },[]);

  const destination = selectedPlace ?? userLoc ?? center;

  useEffect(()=>{
    const t = query.trim(); if(!t || !ready || !autocompleteRef.current){ setSuggestions([]); return; }
    autocompleteRef.current.getPlacePredictions({input:t, componentRestrictions:{country:'vn'}}, (preds:any, status:any)=>{ if(status===window.google.maps.places.PlacesServiceStatus.OK && preds){ setSuggestions(preds.slice(0,6).map((p:any)=>({place_id:p.place_id, description:p.description}))); } else setSuggestions([]); });
  },[query,ready]);

  useEffect(()=>{
    if(!ready || !matrixRef.current) return; let canceled=false; matrixRef.current.getDistanceMatrix({ origins: vendorSpots.map(v=>({lat:v.lat,lng:v.lng})), destinations:[{lat:destination.lat,lng:destination.lng}], travelMode:window.google.maps.TravelMode.DRIVING, unitSystem:window.google.maps.UnitSystem.METRIC }, (resp:any, status:any)=>{ if(canceled) return; if(status===window.google.maps.DistanceMatrixStatus.OK && resp?.rows){ const next:any={}; resp.rows.forEach((row:any,idx:number)=>{ const el=row.elements[0]; const v=vendorSpots[idx]; if(el?.status==='OK'){ next[v.name]={distanceKm:el.distance.value/1000, durationMinutes:el.duration.value/60}; } else { const fallback=haversineKm({lat:v.lat,lng:v.lng},destination); next[v.name]={distanceKm:fallback,durationMinutes:Math.max(18,Math.round(fallback)*4+14)}; } }); setVendorRoutes(next); } else { setMapError('Distance Matrix trả về lỗi, dùng ước lượng.'); } }); return ()=>{ canceled=true; } },[ready,destination.lat,destination.lng]);

  useEffect(()=>{ if(!ready||!directionsRef.current) { setRoute(null); return; } const av = vendorSpots.find(v=>v.name===selectedVendor) ?? vendorSpots[0]; let canceled=false; directionsRef.current.route({ origin:{lat:av.lat,lng:av.lng}, destination, travelMode:window.google.maps.TravelMode.DRIVING }, (res:any,status:any)=>{ if(canceled) return; setRoute(status===window.google.maps.DirectionsStatus.OK?res:null); }); return ()=>{ canceled=true; } },[ready,selectedVendor,destination.lat,destination.lng]);

  const rows = useMemo(()=> vendorSpots.map(v=>{ const r=vendorRoutes[v.name]; const fallback=haversineKm({lat:v.lat,lng:v.lng},destination); const distance=r?.distanceKm ?? fallback; const duration=r?.durationMinutes ?? Math.max(18,Math.round(distance)*4+14); return {...v, distanceKm:distance, durationMinutes:duration, estimatedFee:estimateShippingFee(distance), eta:estimateDeliveryTime(distance)} }).sort((a,b)=>a.distanceKm-b.distanceKm), [destination, vendorRoutes]);

  const active = useMemo(()=> rows.find(r=>r.name===selectedVendor) ?? rows[0] ?? null, [rows,selectedVendor]);
  const totalFee = useMemo(()=> rows.reduce((s,r)=>s+r.estimatedFee,0),[rows]);
  const splitOrders = useMemo(()=> rows.map((r,i)=>({...r, splitName:`Đơn con #${i+1}`, itemCount:i+1})),[rows]);
  const trackingProgress = active? Math.min(92, Math.max(24, Math.round((1-Math.min(active.distanceKm/28,1))*100))) : 0;

  function selectSuggestion(s:Suggestion){ if(!geocoderRef.current) return; geocoderRef.current.geocode({placeId:s.place_id}, (results:any,status:any)=>{ if(status===window.google.maps.GeocoderStatus.OK && results?.[0]){ const loc = results[0].geometry.location; const next={lat:loc.lat(), lng:loc.lng()}; setSelectedPlace(next); setSelectedLabel(results[0].formatted_address ?? s.description); setQuery(results[0].formatted_address ?? s.description); setCenter(next); setZoom(15); setSuggestions([]); } }); }
  function useCurrent(){ if(!navigator.geolocation) return; navigator.geolocation.getCurrentPosition(pos=>{ const p={lat:pos.coords.latitude,lng:pos.coords.longitude}; setUserLoc(p); setSelectedPlace(p); setSelectedLabel('Vị trí hiện tại'); setCenter(p); setZoom(15); }, ()=>setMapError('Không lấy được vị trí')); }
  function reset(){ setCenter(DEFAULT_CENTER); setZoom(13); setSelectedVendor(DEFAULT_VENDOR_NAME); setSelectedPlace(null); setSelectedLabel(''); setUserLoc(null); setQuery(''); setSuggestions([]); setRoute(null); setMapError(null); }
  function chooseCheapest(){ const cheapest=[...rows].sort((a,b)=>a.estimatedFee-b.estimatedFee)[0]; if(!cheapest) return; setSelectedVendor(cheapest.name); setCenter({lat:cheapest.lat,lng:cheapest.lng}); setZoom(15); setQuery(`${cheapest.name}, ${cheapest.city}`); }

  const markers = [ ...vendorSpots.map(v=>({position:{lat:v.lat,lng:v.lng}, title:`${v.name} - ${v.city}`, kind:'shop' as const})), ...(selectedPlace? [{position:selectedPlace, title:selectedLabel||'Điểm nhận', kind:'customer' as const}]:[]) ];

  return (
    <section className="page content-section maps-page">
      <div className="maps-hero">
        <div>
          <span className="pill"><Satellite size={14} /> Google Maps API + Places + Directions</span>
          <h2>Map (Google) — chỉ xem, pin shop, autocomplete, route tracking</h2>
          <p>Bản đồ đã chuyển sang Google Maps thật; bản đồ ở chế độ view-only (khóa mọi tương tác kéo/di chuyển marker).</p>
        </div>

        <div className="maps-search-card">
          <label><span>Tìm địa chỉ</span>
            <div className="maps-search-row"><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter' && suggestions[0]) selectSuggestion(suggestions[0]); }} placeholder="Gõ địa chỉ..." />
              <button className="primary-button" onClick={()=>suggestions[0]&&selectSuggestion(suggestions[0])}><Search size={16}/> Tìm</button></div>
          </label>
          {query.trim() && suggestions.length>0 && <div className="maps-autocomplete">{suggestions.map(s=> <button key={s.place_id} className="maps-autocomplete-item" onClick={()=>selectSuggestion(s)}><MapPin size={14}/><span>{s.description}</span></button>)}</div>}
          <div className="maps-action-row"><button className="secondary-button" onClick={useCurrent}><LocateFixed size={16}/> Vị trí hiện tại</button><button className="secondary-button" onClick={reset}><RotateCcw size={16}/> Reset map</button><button className="secondary-button maps-cheapest-button" onClick={chooseCheapest}><Store size={16}/> Chọn shop rẻ nhất</button></div>
          <p className="maps-hint">Map đã khóa: không kéo, không đổi góc, không di chuyển marker.</p>
        </div>
      </div>

      {(mapError) && <div className="maps-alert">{mapError}</div>}

      <div className="maps-layout">
        <div className="maps-map-column">
          <div className="maps-map-toolbar"><strong>Google Map (view-only)</strong><span>Center: {center.lat.toFixed(4)}, {center.lng.toFixed(4)} • Zoom {zoom}</span></div>
          <ReadOnlyMap ready={ready} center={center} zoom={zoom} markers={markers} route={route} ariaLabel="Google map chỉ xem" />
          {selectedPlace && <div className="maps-selected-place"><div><p className="maps-label">Địa chỉ đã chọn</p><strong>{selectedLabel||'Điểm nhận'}</strong></div><div className="maps-coords">Lat {selectedPlace.lat.toFixed(5)} • Lng {selectedPlace.lng.toFixed(5)}</div></div>}
        </div>

        <aside className="maps-side-column">
          <div className="maps-card"><p className="maps-label">Cửa hàng gần bạn</p><div className="maps-stores">{rows.map(v=> <button key={v.name} className={`maps-store-card ${v.name===active?.name?'active':''}`} onClick={()=>{ setSelectedVendor(v.name); setCenter({lat:v.lat,lng:v.lng}); setZoom(15); }}><div><strong>{v.name}</strong><span>{v.city}</span></div><div className="maps-distance">{formatDistance(v.distanceKm)}</div><small>Ship: {v.estimatedFee.toLocaleString('vi-VN')}đ • {v.eta}</small></button>)}</div></div>

          <div className="maps-card"><p className="maps-label">Đường đi thực</p>{route && active? <div className="maps-route-summary"><div><strong>{active.name}</strong><span>Route: {formatDistance(active.distanceKm)} • {formatDuration(active.durationMinutes)}</span></div><div className="maps-route-fee">Phí ship ước lượng: {active.estimatedFee.toLocaleString('vi-VN')}đ</div><small>Route bởi Google Directions.</small></div> : <div className="maps-empty">Chưa có route chuẩn.</div>}</div>

          <div className="maps-card"><p className="maps-label">Tách đơn theo vị trí</p><div className="maps-split-summary"><strong>{splitOrders.length} shop → {splitOrders.length} đơn</strong><span>Phí tổng: {totalFee.toLocaleString('vi-VN')}đ</span></div><div className="maps-split-list">{splitOrders.map((s:any,i)=> <div key={s.name} className={`maps-split-item ${s.name===active?.name?'active':''}`}><div className="maps-split-head"><div><strong>{s.name}</strong><span>{s.city}</span></div><div className="maps-split-badge">{s.itemCount} món</div></div><div className="maps-split-meta"><span><Truck size={14}/> Ship {s.estimatedFee.toLocaleString('vi-VN')}đ</span><span><Clock3 size={14}/> {s.eta}</span></div></div>)}</div></div>

          <div className="maps-card"><p className="maps-label">Bản đồ theo dõi đơn hàng</p><div className="maps-tracking-card"><div className="maps-tracking-top"><div><strong>{active?.name??'Chưa chọn'}</strong><span>{active?.city??''}</span></div><div className="maps-tracking-pill">{trackingProgress}%</div></div><div className="maps-tracking-bar"><span style={{width:`${trackingProgress}%`}}/></div><div className="maps-tracking-steps"><div className="maps-tracking-step done"><span>1</span><small>Shop xác nhận</small></div><div className={`maps-tracking-step ${route?'active':''}`}><span>2</span><small>Shipper đang di chuyển</small></div><div className={`maps-tracking-step ${route?'done':''}`}><span>3</span><small>Đến tay khách</small></div></div><small className="maps-tracking-note">Mini map chế độ xem: không kéo, không sửa route.</small></div><ReadOnlyMap ready={ready} center={destination} zoom={13} markers={active? [{position:{lat:active.lat,lng:active.lng},title:active.name,kind:'shop'},{position:destination,title:selectedLabel||'Điểm nhận',kind:'customer'}]:[] } route={route} ariaLabel="mini-tracking"/></div>

          <div className="maps-card"><p className="maps-label">Gợi ý địa điểm</p><div className="maps-results">{suggestions.length===0 ? <div className="maps-empty">Nhập để nhận gợi ý Google Places</div> : suggestions.map(s=> <button key={s.place_id} className="maps-result-item" onClick={()=>selectSuggestion(s)}><MapPin size={16}/><span>{s.description}</span></button>)}</div></div>
        </aside>
      </div>
    </section>
  );
}

export default MapsPage;
