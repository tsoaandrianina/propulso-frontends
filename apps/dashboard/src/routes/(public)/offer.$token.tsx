import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { BASE_API_URL } from '@/constants';

interface PublicOfferApartment {
  ref: string;
  building: string | null;
  typology: string | null;
  livingArea: number | null;
  outdoorArea: number | null;
  orientation: string | null;
  numberOfParkings: number | null;
  price: number | null;
  status: string | null;
  floorNumber: number | null;
}

interface PublicOfferData {
  status: string | null;
  apartments: PublicOfferApartment[];
  programName: string | null;
}

export const Route = createFileRoute('/(public)/offer/$token')({
  component: PublicOfferPage,
});

function PublicOfferPage() {
  const { token } = Route.useParams();
  const [data, setData] = useState<PublicOfferData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`${BASE_API_URL}/api/public/offers/${token}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((json) => setData(json))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-gray-500">Chargement...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800">Lien introuvable</h1>
          <p className="mt-2 text-gray-500">Cette offre n'existe pas ou n'est plus disponible.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="mb-8 text-center">
          {data.programName && (
            <p className="mb-1 text-sm font-medium uppercase tracking-wider text-gray-500">
              {data.programName}
            </p>
          )}
          <h1 className="text-3xl font-bold text-gray-900">Votre offre personnalisée</h1>
          {data.status && (
            <span className="mt-3 inline-block rounded-full bg-blue-100 px-4 py-1 text-sm font-medium text-blue-800">
              {data.status}
            </span>
          )}
        </div>

        <div className="space-y-4">
          {data.apartments.map((apt, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
            >
              <div className="border-b border-gray-100 bg-gray-50 px-6 py-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-gray-900">
                    {apt.ref || `Lot ${index + 1}`}
                  </span>
                  {apt.typology && (
                    <span className="rounded bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700">
                      {apt.typology}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-8 gap-y-4 px-6 py-5 sm:grid-cols-3">
                {apt.price != null && (
                  <DetailItem
                    label="Prix"
                    value={new Intl.NumberFormat('fr-FR', {
                      style: 'currency',
                      currency: 'EUR',
                      maximumFractionDigits: 0,
                    }).format(apt.price)}
                    highlight
                  />
                )}
                {apt.livingArea != null && (
                  <DetailItem label="Surface habitable" value={`${apt.livingArea} m²`} />
                )}
                {apt.outdoorArea != null && apt.outdoorArea > 0 && (
                  <DetailItem label="Surface extérieure" value={`${apt.outdoorArea} m²`} />
                )}
                {apt.floorNumber != null && (
                  <DetailItem
                    label="Étage"
                    value={apt.floorNumber === 0 ? 'RDC' : `${apt.floorNumber}e`}
                  />
                )}
                {apt.orientation && (
                  <DetailItem label="Orientation" value={formatOrientation(apt.orientation)} />
                )}
                {apt.building && <DetailItem label="Bâtiment" value={apt.building} />}
                {apt.numberOfParkings != null && apt.numberOfParkings > 0 && (
                  <DetailItem
                    label="Parkings"
                    value={`${apt.numberOfParkings}`}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {data.apartments.length > 1 && (
          <div className="mt-6 rounded-xl border border-gray-200 bg-white px-6 py-4 text-center shadow-sm">
            <span className="text-sm text-gray-500">Total</span>
            <div className="text-2xl font-bold text-gray-900">
              {new Intl.NumberFormat('fr-FR', {
                style: 'currency',
                currency: 'EUR',
                maximumFractionDigits: 0,
              }).format(
                data.apartments.reduce((sum, apt) => sum + (apt.price ?? 0), 0),
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailItem({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <div className="text-xs text-gray-500">{label}</div>
      <div className={highlight ? 'text-lg font-bold text-gray-900' : 'font-medium text-gray-800'}>
        {value}
      </div>
    </div>
  );
}

function formatOrientation(value: string): string {
  const map: Record<string, string> = {
    NORTH: 'Nord',
    SOUTH: 'Sud',
    EAST: 'Est',
    WEST: 'Ouest',
    NORTH_EAST: 'Nord-Est',
    NORTH_WEST: 'Nord-Ouest',
    SOUTH_EAST: 'Sud-Est',
    SOUTH_WEST: 'Sud-Ouest',
  };
  return map[value] ?? value;
}
