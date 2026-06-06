export function ActivityHistorySection() {
  const activities = [
    {
      color: 'bg-blue-500',
      title: 'Prix Mis à Jour',
      description: 'Prix de base modifié de 380 000 € à 385 000 €',
      author: 'Par Admin',
      time: 'Il y a 2 jours',
    },
    {
      color: 'bg-orange-500',
      title: 'Option Expirée',
      description: 'Option du lead "Martin Dubois" expirée',
      author: 'Système',
      time: 'Il y a 5 jours',
    },
    {
      color: 'bg-purple-500',
      title: 'Visite Planifiée',
      description: 'Visite du site avec Sarah Connor',
      author: 'Par Alex Johnson',
      time: 'Il y a 1 semaine',
    },
    {
      color: 'bg-green-500',
      title: 'Unité Créée',
      description: "Ajoutée au système d'inventaire",
      author: 'Système',
      time: 'Il y a 3 semaines',
    },
    {
      color: 'bg-gray-500',
      title: 'Ressources 3D Téléchargées',
      description: 'Plans et rendus ajoutés',
      author: 'Par Équipe Design',
      time: 'Il y a 1 mois',
      isLast: true,
    },
  ];

  return (
    <div className="bg-dark-card rounded-xl border border-dark-border p-6">
      <h3 className="font-semibold text-lg mb-4">Historique d&apos;Activité</h3>
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div key={index} className="flex space-x-3">
            <div className="flex flex-col items-center">
              <div className={`${activity.color} w-2 h-2 rounded-full`}></div>
              {!activity.isLast && (
                <div className="w-px h-full bg-dark-border mt-2"></div>
              )}
            </div>
            <div className="flex-1 pb-4">
              <div className="text-sm font-medium mb-1">{activity.title}</div>
              <div className="text-xs text-dark-text-secondary mb-1">
                {activity.description}
              </div>
              <div className="text-xs text-dark-text-secondary">
                {activity.author} • {activity.time}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

