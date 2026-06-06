import { programBreakdownData } from '../data/constants';

export function ProgramBreakdownSection() {

  return (
    <section className="mt-8">
      <div className="bg-dark-card rounded-xl border border-dark-border p-6">
        <h3 className="text-lg font-semibold mb-6 flex items-center">
          <i className="fa-solid fa-building text-blue-400 mr-2"></i>
          Détail Performance par Programme
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border">
                <th className="text-left text-xs font-semibold text-dark-text-secondary uppercase py-3 px-4">
                  Programme
                </th>
                <th className="text-left text-xs font-semibold text-dark-text-secondary uppercase py-3 px-4">
                  Total Unités
                </th>
                <th className="text-left text-xs font-semibold text-dark-text-secondary uppercase py-3 px-4">
                  Vendus
                </th>
                <th className="text-left text-xs font-semibold text-dark-text-secondary uppercase py-3 px-4">
                  Réservés
                </th>
                <th className="text-left text-xs font-semibold text-dark-text-secondary uppercase py-3 px-4">
                  Disponibles
                </th>
                <th className="text-left text-xs font-semibold text-dark-text-secondary uppercase py-3 px-4">
                  Revenu
                </th>
                <th className="text-left text-xs font-semibold text-dark-text-secondary uppercase py-3 px-4">
                  % Achèvement
                </th>
                <th className="text-left text-xs font-semibold text-dark-text-secondary uppercase py-3 px-4">
                  Statut
                </th>
              </tr>
            </thead>
            <tbody>
              {programBreakdownData.map((program, index) => (
                <tr
                  key={program.name}
                  className={`border-b border-dark-border hover:bg-dark-bg/50 transition-colors ${
                    index === programBreakdownData.length - 1 ? '' : 'border-b'
                  }`}
                >
                  <td className="py-4 px-4">
                    <div className="font-medium">{program.name}</div>
                    <div className="text-xs text-dark-text-secondary">{program.location}</div>
                  </td>
                  <td className="py-4 px-4 text-sm">{program.total}</td>
                  <td className="py-4 px-4 text-sm text-green-400 font-semibold">
                    {program.sold}
                  </td>
                  <td className="py-4 px-4 text-sm text-orange-400 font-semibold">
                    {program.reserved}
                  </td>
                  <td className="py-4 px-4 text-sm text-blue-400 font-semibold">
                    {program.available}
                  </td>
                  <td className="py-4 px-4 text-sm font-semibold">{program.revenue}</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 bg-dark-bg rounded-full h-2">
                        <div
                          className={`bg-linear-to-r ${program.progressColor} h-2 rounded-full`}
                          style={{ width: `${program.completion}%` }}
                        ></div>
                      </div>
                      <span className="text-xs font-semibold">{program.completion}%</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`${program.statusColor} px-3 py-1 rounded-full text-xs font-medium`}
                    >
                      {program.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

