"use client";

import "leaflet/dist/leaflet.css";

import dynamic from "next/dynamic";
import { Fragment, useEffect } from "react";

import { Shelter } from "@/types";

const MapContainer = dynamic(async () => (await import("react-leaflet")).MapContainer, { ssr: false });
const TileLayer = dynamic(async () => (await import("react-leaflet")).TileLayer, { ssr: false });
const Marker = dynamic(async () => (await import("react-leaflet")).Marker, { ssr: false });
const Popup = dynamic(async () => (await import("react-leaflet")).Popup, { ssr: false });
const Polyline = dynamic(async () => (await import("react-leaflet")).Polyline, { ssr: false });

type Props = {
  shelters: Shelter[];
  incident: { lat: number; lng: number };
};

export default function ShelterMap({ shelters, incident }: Props) {
  useEffect(() => {
    import("leaflet").then((L) => {
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"
      });
    });
  }, []);

  return (
    <div className="card h-[420px]">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold">Shelter & Rescue Mapping</h3>
        <span className="pill">Geo-prioritized routes</span>
      </div>
      <MapContainer center={[incident.lat, incident.lng]} zoom={12} className="h-[350px] rounded-xl">
        <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Marker position={[incident.lat, incident.lng]}>
          <Popup>Incident Location</Popup>
        </Marker>
        {shelters.map((shelter) => (
          <Fragment key={shelter.id}>
            <Marker position={[shelter.latitude, shelter.longitude]}>
              <Popup>
                <div className="text-slate-900">
                  <p className="font-semibold">{shelter.name}</p>
                  <p>Capacity: {shelter.occupancy}/{shelter.capacity}</p>
                  <p>Distance: {shelter.distance_km} km</p>
                  <p>ETA: {shelter.eta_minutes} min</p>
                </div>
              </Popup>
            </Marker>
            <Polyline positions={[[incident.lat, incident.lng], [shelter.latitude, shelter.longitude]]} />
          </Fragment>
        ))}
      </MapContainer>
    </div>
  );
}
