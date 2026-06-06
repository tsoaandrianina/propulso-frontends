'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer, ZoomControl, useMap, useMapEvent } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L, { type LeafletMouseEvent } from 'leaflet';
import { useDebounce } from 'use-debounce';

type SearchResult = {
  display_name: string;
  lat: string;
  lon: string;
};

type SelectedLocation = {
  lat: number;
  lon: number;
  name?: string;
};

type LeafletLocationSearchProps = {
  value?: {
    latitude?: number;
    longitude?: number;
  };
  onChange: (payload: {
    latitude: number;
    longitude: number;
    name?: string;
    city?: string;
    country?: string;
  }) => void;
  onClear?: () => void;
  placeholder?: string;
};

type ReverseGeocodeResult = {
  display_name?: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
    state?: string;
    country?: string;
  };
};

const DEFAULT_CENTER: [number, number] = [-18.8792, 47.5079];
const DEFAULT_ZOOM = 13;

function ChangeView({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);

  return null;
}

function MapClickHandler({ onPick }: { onPick: (lat: number, lon: number) => void }) {
  useMapEvent('click', (event: LeafletMouseEvent) => {
    onPick(event.latlng.lat, event.latlng.lng);
  });

  return null;
}

export default function LeafletLocationSearch({
  value,
  onChange,
  onClear,
  placeholder = 'Rechercher un lieu (ville, adresse, pays...)',
}: LeafletLocationSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<SelectedLocation | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>(DEFAULT_CENTER);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [debouncedQuery] = useDebounce(searchQuery, 500);
  const reverseAbortControllerRef = useRef<AbortController | null>(null);

  const redIcon = useMemo(
    () =>
      new L.Icon({
        iconUrl:
          'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      }),
    [],
  );

  useEffect(() => {
    const iconDefault = L.Icon.Default.prototype as L.Icon.Default & { _getIconUrl?: string };
    if (iconDefault._getIconUrl) {
      delete iconDefault._getIconUrl;
    }
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
  }, []);

  useEffect(() => {
    if (value?.latitude != null && value?.longitude != null) {
      const lat = Number(value.latitude);
      const lon = Number(value.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        setSelectedLocation((prev) => ({
          lat,
          lon,
          name: prev?.name,
        }));
        setMapCenter([lat, lon]);
        return;
      }
    }
    setSelectedLocation(null);
  }, [value?.latitude, value?.longitude]);

  const handleSearch = useCallback(async (query: string) => {
    if (!query) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsSearching(true);
    setErrorMessage(null);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query,
        )}&limit=5`,
        { signal: controller.signal },
      );
      if (!response.ok) {
        throw new Error('La recherche a échoué.');
      }
      const data = (await response.json()) as SearchResult[];
      setSearchResults(data);
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        setErrorMessage('Erreur lors de la recherche. Réessayez.');
      }
    } finally {
      setIsSearching(false);
    }
  }, []);

  const reverseGeocode = useCallback(async (lat: number, lon: number) => {
    reverseAbortControllerRef.current?.abort();
    const controller = new AbortController();
    reverseAbortControllerRef.current = controller;
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
          lat,
        )}&lon=${encodeURIComponent(lon)}&addressdetails=1`,
        { signal: controller.signal },
      );
      if (!response.ok) return null;
      return (await response.json()) as ReverseGeocodeResult;
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        return null;
      }
      return null;
    }
  }, []);

  const resolveAddressForCoordinates = useCallback(
    async (lat: number, lon: number, fallbackName?: string) => {
      const result = await reverseGeocode(lat, lon);
      if (!result) return;
      const address = result.address;
      const city =
        address?.city ??
        address?.town ??
        address?.village ??
        address?.municipality ??
        address?.county ??
        address?.state;
      const country = address?.country;
      const name = result.display_name ?? fallbackName;

      setSelectedLocation((prev) => {
        if (!prev || prev.lat !== lat || prev.lon !== lon) return prev;
        return { ...prev, name };
      });

      onChange({
        latitude: lat,
        longitude: lon,
        name,
        city,
        country,
      });
    },
    [onChange, reverseGeocode],
  );

  useEffect(() => {
    const query = debouncedQuery.trim();
    if (!query) {
      setSearchResults([]);
      setErrorMessage(null);
      return;
    }
    handleSearch(query);
  }, [debouncedQuery, handleSearch]);

  const handleSelectLocation = useCallback(
    (result: SearchResult) => {
      const lat = parseFloat(result.lat);
      const lon = parseFloat(result.lon);
      const name = result.display_name;

      setSelectedLocation({ lat, lon, name });
      setMapCenter([lat, lon]);
      setSearchResults([]);
      setSearchQuery('');
      onChange({ latitude: lat, longitude: lon, name });
      resolveAddressForCoordinates(lat, lon, name);
    },
    [onChange, resolveAddressForCoordinates],
  );

  const handlePickFromMap = useCallback(
    (lat: number, lon: number) => {
      setSelectedLocation((prev) => ({
        lat,
        lon,
        name: prev?.name,
      }));
      setMapCenter([lat, lon]);
      onChange({ latitude: lat, longitude: lon });
      resolveAddressForCoordinates(lat, lon);
    },
    [onChange, resolveAddressForCoordinates],
  );

  const handleClear = () => {
    setSelectedLocation(null);
    setMapCenter(DEFAULT_CENTER);
    setSearchResults([]);
    setSearchQuery('');
    onClear?.();
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative h-72 overflow-hidden rounded-lg border border-gray-200">
        <div className="absolute left-1/2 top-3 z-1000 w-[min(520px,90%)] -translate-x-1/2 rounded-2xl border border-white/40 bg-white/40 p-3 shadow-md backdrop-blur">
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={placeholder}
                className="flex-1 rounded-full border border-white/60 bg-white/30 px-4 py-2 text-sm text-gray-900 placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {selectedLocation && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100"
                >
                  Effacer
                </button>
              )}
            </div>

            {isSearching && (
              <p className="text-xs text-gray-700">Recherche en cours...</p>
            )}
            {errorMessage && <p className="text-xs text-red-600">{errorMessage}</p>}

            {searchResults.length > 0 && (
              <div className="max-h-60 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                {searchResults.map((result, index) => (
                  <button
                    type="button"
                    key={`${result.lat}-${result.lon}-${index}`}
                    onClick={() => handleSelectLocation(result)}
                    className="w-full border-b border-gray-100 p-3 text-left text-sm text-gray-800 transition-colors hover:bg-blue-50 last:border-b-0"
                  >
                    {result.display_name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <MapContainer
          center={mapCenter}
          zoom={DEFAULT_ZOOM}
          className="h-full w-full"
          zoomControl={false}
        >
          <ChangeView center={mapCenter} zoom={selectedLocation ? 15 : DEFAULT_ZOOM} />
          <MapClickHandler onPick={handlePickFromMap} />
          <ZoomControl position="bottomright" />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {selectedLocation &&
            Number.isFinite(selectedLocation.lat) &&
            Number.isFinite(selectedLocation.lon) && (
            <Marker position={[selectedLocation.lat, selectedLocation.lon]} icon={redIcon}>
              <Popup>
                <div className="space-y-1">
                  {selectedLocation.name && (
                    <p className="text-sm font-semibold">{selectedLocation.name}</p>
                  )}
                  <p className="text-xs">Lat: {selectedLocation.lat.toFixed(6)}</p>
                  <p className="text-xs">Lon: {selectedLocation.lon.toFixed(6)}</p>
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
      <p className="text-xs text-gray-500">
        Astuce : cliquez directement sur la carte pour choisir une position.
      </p>
    </div>
  );
}
