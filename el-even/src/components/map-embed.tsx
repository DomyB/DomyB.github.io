/** An OpenStreetMap view of one place, loaded only when it scrolls into sight. */
export function MapEmbed({ lat, lon, label, className = "" }: { lat: number; lon: number; label: string; className?: string }) {
  const dLat = 0.0065;
  const dLon = 0.011;
  const bbox = [lon - dLon, lat - dLat, lon + dLon, lat + dLat].map((n) => n.toFixed(5)).join(",");
  return (
    <iframe
      title={`Map: ${label}`}
      src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(5)},${lon.toFixed(5)}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={`block w-full border border-stone grayscale-[0.35] ${className}`}
    />
  );
}

export function directionsUrl(lat: number, lon: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;
}
