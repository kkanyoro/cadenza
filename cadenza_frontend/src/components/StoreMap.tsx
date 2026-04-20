"use client";

import React from "react";
// Import the components
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default Leaflet icon missing in Next.js
const DefaultIcon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface Store {
    id: number;
    name: string;
    address: string;
    lat: any; // Using any here to handle DecimalField strings from Django
    lng: any;
}

interface StoreMapProps {
    stores: Store[];
}

export default function StoreMap({ stores }: StoreMapProps) {
    // Nairobi Center
    const centerPosition: [number, number] = [-1.286389, 36.817223];

    return (
        <div className="h-full w-full z-0">
            <MapContainer
                // @ts-ignore - This bypasses the 'center' property error
                center={centerPosition}
                zoom={13}
                scrollWheelZoom={false}
                style={{ height: "100%", width: "100%" }}
            >
                <TileLayer
                    // @ts-ignore - This bypasses the 'attribution' property error
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {stores.map((store) => (
                    <Marker
                        key={store.id}
                        // @ts-ignore
                        position={[parseFloat(store.lat), parseFloat(store.lng)]}
                    >
                        <Popup>
                            <div className="p-1 font-sans">
                                <h4 className="font-bold text-primary">{store.name}</h4>
                                <p className="text-[10px] text-muted-foreground">{store.address}</p>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}