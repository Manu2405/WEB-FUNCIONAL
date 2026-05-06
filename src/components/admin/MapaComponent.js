// src/components/admin/MapaComponent.jsx
import React, { useEffect, useState } from 'react';
import { MapPin, Navigation, Loader, Crosshair } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import toast from 'react-hot-toast';

// Fix iconos
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Actualiza centro
function MapUpdater({ lat, lng }) {
  const map = useMap();

  useEffect(() => {
    if (lat !== null && lng !== null) {
      map.setView([lat, lng], map.getZoom(), { animate: true });
    }
  }, [lat, lng, map]);

  return null;
}

// Click handler
function MapClickHandler({ onMapClick, editable }) {
  useMapEvents({
    click: (e) => {
      if (editable) {
        const { lat, lng } = e.latlng;
        onMapClick(lat, lng);
      }
    },
  });
  return null;
}

// Reverse geocode
async function fetchReverseGeocode(lat, lng) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=es`
    );
    const data = await response.json();
    return data.display_name
      ? data.display_name.split(',').slice(0, 4).join(', ')
      : '';
  } catch (error) {
    console.error(error);
    return '';
  }
}

function parseCoord(value) {
  if (value === null || value === undefined || value === '') return null;

  let num = parseFloat(String(value).replace(',', '.'));

  if (isNaN(num)) return null;

  // 🔥 FIX: detectar coordenadas mal escaladas (sin decimal)
  if (Math.abs(num) > 180) {
    num = num / 1000000; // ajusta automáticamente
  }

  return num;
}

const MapaComponent = ({
  latitud,
  longitud,
  nombre,
  direccion,
  soloLectura = false,
  altura = '400px',
  onCoordenadasChange,
  onDireccionChange,
  editable = false
}) => {

  const [loadingLocation, setLoadingLocation] = useState(false);
  const [currentLat, setCurrentLat] = useState(null);
  const [currentLng, setCurrentLng] = useState(null);

  // 🔥 SINCRONIZACIÓN CORRECTA
  useEffect(() => {
    const lat = parseCoord(latitud);
    const lng = parseCoord(longitud);

    if (lat !== null && lng !== null) {
      setCurrentLat(lat);
      setCurrentLng(lng);
    } else if (editable && !soloLectura && lat === null && lng === null) {
      setCurrentLat(-17.3895);
      setCurrentLng(-66.1568);
    }
  }, [latitud, longitud, editable, soloLectura]);

  // 🔥 VALIDACIÓN SIMPLE Y FIABLE
  const tieneCoords = currentLat !== null && currentLng !== null;

  const centerLat = tieneCoords ? currentLat : -17.3895;
  const centerLng = tieneCoords ? currentLng : -66.1568;

  const handleMapClick = async (lat, lng) => {
    setCurrentLat(lat);
    setCurrentLng(lng);
    onCoordenadasChange?.(lat, lng);

    if (onDireccionChange) {
      toast.loading('Obteniendo dirección...', { id: 'rgc' });
      const address = await fetchReverseGeocode(lat, lng);
      if (address) {
        onDireccionChange(address);
        toast.success('Dirección encontrada', { id: 'rgc' });
      } else {
        toast.dismiss('rgc');
      }
    }
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocalización no soportada');
      return;
    }

    setLoadingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        setCurrentLat(lat);
        setCurrentLng(lng);
        onCoordenadasChange?.(lat, lng);

        if (onDireccionChange) {
          const address = await fetchReverseGeocode(lat, lng);
          if (address) onDireccionChange(address);
        }

        setLoadingLocation(false);
      },
      () => {
        toast.error('No se pudo obtener tu ubicación');
        setLoadingLocation(false);
      }
    );
  };

  const mostrarLat = tieneCoords ? currentLat.toFixed(6) : 'No disponible';
  const mostrarLng = tieneCoords ? currentLng.toFixed(6) : 'No disponible';

  if (!tieneCoords && !editable) {
    return (
      <div className="bg-gray-100 rounded-xl flex items-center justify-center" style={{ height: altura }}>
        <div className="text-center text-gray-400">
          <MapPin size={48} />
          <p>Ubicación no disponible</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ height: altura }}>
        <MapContainer
          center={[centerLat, centerLng]}
          zoom={16}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {tieneCoords && (
            <Marker
              position={[currentLat, currentLng]}
              draggable={!soloLectura && editable}
              eventHandlers={{
                dragend: (e) => {
                  const { lat, lng } = e.target.getLatLng();
                  handleMapClick(lat, lng);
                },
              }}
            >
              <Popup>
                {nombre || 'Sucursal'} <br />
                {direccion || 'Sin dirección'}
              </Popup>
            </Marker>
          )}

          <MapUpdater lat={currentLat} lng={currentLng} />

          {!soloLectura && editable && (
            <MapClickHandler onMapClick={handleMapClick} editable />
          )}
        </MapContainer>
      </div>

      <p className="text-xs mt-2">
        📌 {mostrarLat}, {mostrarLng}
      </p>
    </div>
  );
};

export default MapaComponent;