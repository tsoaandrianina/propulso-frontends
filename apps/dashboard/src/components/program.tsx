type Props = {
  image: string;
  name: string;
  localisation: string;
  total: number;
  available: number;
  sold: number;
  averagePrice: number;
  delivery?: number;
  status: keyof typeof programStatus;
};

const programStatus = {
  forSale: {
    bgColor: 'bg-accent-green',
    label: 'En Vente',
  },
  preSale: {
    bgColor: 'bg-orange-500',
    label: 'Pré-vente',
  },
  delivery: {
    bgColor: 'bg-purple-500',
    label: 'Livraison',
  },
};

export const ProgramCard = ({
  name,
  localisation,
  image,
  total,
  available,
  sold,
  averagePrice,
  delivery,
  status,
}: Props) => {
  const currentStatus = programStatus[status];

  const statusLabel =
    status === 'delivery' && delivery
      ? `${currentStatus.label} ${delivery}`
      : currentStatus.label;

  return (
    <div className="bg-dark-secondary rounded-xl border border-slate-700 overflow-hidden hover:border-accent-blue transition-colors">
      <div className="relative h-48">
        <img
          className="w-full h-full object-cover"
          src={image}
          alt="modern luxury residential building exterior architectural render dark evening lighting"
        />
        <div
          className={`absolute top-4 right-4 ${currentStatus.bgColor} px-3 py-1 rounded-full text-xs font-medium`}
        >
          {statusLabel}
        </div>
        <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 backdrop-blur px-3 py-2 rounded">
          <p className="text-white font-medium">{name}</p>
          <p className="text-slate-300 text-sm">{localisation}</p>
        </div>
      </div>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <p className="text-xl font-bold text-accent-blue">{total}</p>
              <p className="text-xs text-slate-400">Lots Total</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-accent-green">{available}</p>
              <p className="text-xs text-slate-400">Disponibles</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-orange-500">{sold}</p>
              <p className="text-xs text-slate-400">Vendus</p>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-sm">Prix moyen</p>
            <p className="font-semibold">{averagePrice}</p>
          </div>
          <button className="bg-accent-blue px-4 py-2 rounded-lg text-sm font-medium">
            Voir Détails
          </button>
        </div>
      </div>
    </div>
  );
};
