// ProgramsActivitySection.tsx
import React, { useEffect, useRef, useState } from 'react';
import { FaPlus } from 'react-icons/fa';
import { ACTIVITIES } from '../data/programs-activity';
import { ProgramCard } from './program-card';
import { ActivityItem } from './activity';
import { useInfiniteProgramsQuery } from '@/hooks/api/query/use-programs';

type ActivityFilter = 'all' | 'sales' | 'leads' | 'production';

export const ProgramsActivitySection: React.FC = () => {
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>('all');
  const { programs, isLoading, isFetching, hasNextPage, fetchNextPage } =
    useInfiniteProgramsQuery({ pageSize: 6 });
  const listRef = useRef<HTMLDivElement | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const handleNewProgram = () => {
    console.log('Creating new program...');
  };

  const handleViewAllPrograms = () => {
    console.log('Viewing all programs...');
  };

  const handleViewAllActivities = () => {
    console.log('Viewing all activities...');
  };

  const handleManageProgram = (programId: string) => {
    console.log('Managing program:', programId);
  };


  const handleActivityAction = (activityId: string, actionType: string) => {
    console.log('Activity action:', activityId, actionType);
  };

  const filteredActivities =
    activityFilter === 'all'
      ? ACTIVITIES
      : ACTIVITIES.filter((activity) => {
          if (activityFilter === 'sales') return activity.type === 'contract';
          if (activityFilter === 'leads') return activity.type === 'lead';
          if (activityFilter === 'production') return activity.type === 'model';
          return true;
        });

  useEffect(() => {
    if (!hasNextPage || isFetching) {
      return;
    }
    const root = listRef.current;
    const target = loadMoreRef.current;
    if (!root || !target) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          fetchNextPage();
        }
      },
      { root, rootMargin: '0px', threshold: 0.1 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetching]);

  return (
    <section
      id="programs-activity-section"
      className="grid grid-cols-2 gap-6 mb-8"
    >
      {/* Active Programs */}
      <div
        id="active-programs"
        className="bg-dark-card rounded-xl p-6 border border-dark-border"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">Programmes Actifs</h3>
          <div className="flex space-x-2">
            <button
              onClick={handleNewProgram}
              className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-xs transition-all"
            >
              <FaPlus className="mr-1" /> Nouveau Programme
            </button>
            <button
              onClick={handleViewAllPrograms}
              className="text-blue-500 hover:text-blue-400 text-sm transition-colors"
            >
              Voir Tout
            </button>
          </div>
        </div>

        <div
          ref={listRef}
          className="space-y-4 max-h-96 overflow-y-auto no-scrollbar pr-1"
        >
          {isLoading ? (
            <div className="text-sm text-dark-text-secondary">
              Chargement des programmes...
            </div>
          ) : (
            programs.map((program) => (
              <ProgramCard
                key={program.id ?? program.name}
                program={program}
                onManage={handleManageProgram}
              />
            ))
          )}
          <div ref={loadMoreRef} />
          {isFetching && (
            <div className="text-xs text-dark-text-secondary">
              Chargement...
            </div>
          )}
          {!hasNextPage && programs.length > 0 && (
            <div className="text-xs text-dark-text-secondary">
              Tous les programmes sont chargés.
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div
        id="recent-activity"
        className="bg-dark-card rounded-xl p-6 border border-dark-border"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">Activité Récente</h3>
          <div className="flex space-x-2">
            <select
              value={activityFilter}
              onChange={(e) =>
                setActivityFilter(e.target.value as ActivityFilter)
              }
              aria-label="Filtrer les activités"
              className="bg-dark-bg border border-dark-border rounded-lg px-3 py-1 text-xs focus:border-blue-500 focus:outline-none"
            >
              <option value="all">Toutes Activités</option>
              <option value="sales">Ventes uniquement</option>
              <option value="leads">Leads uniquement</option>
              <option value="production">Production 3D</option>
            </select>
            <button
              onClick={handleViewAllActivities}
              className="text-blue-500 hover:text-blue-400 text-sm transition-colors"
            >
              Voir Tout
            </button>
          </div>
        </div>

        <div className="space-y-4 max-h-96 overflow-y-auto no-scrollbar">
          {filteredActivities.map((activity) => (
            <ActivityItem
              key={activity.id}
              activity={activity}
              onAction={handleActivityAction}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
