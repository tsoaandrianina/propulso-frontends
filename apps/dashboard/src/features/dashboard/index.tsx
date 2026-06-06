import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import {
  Drawer,
  DrawerTrigger,
} from '@workspace/ui/components/drawer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@workspace/ui/components/tabs';
import type { Chart } from 'chart.js';
import { useEffect, useRef, useState } from 'react';
import { FaArrowsAlt, FaSearch } from 'react-icons/fa';
import { FaDesktop, FaFilter, FaGear, FaPlus } from 'react-icons/fa6';

import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { DirectionView } from './components/direction';
import { GestionView } from './components/gestion';
import { SalesView } from './components/sales';
import { MarketingView } from './components/marketing';
import { CreateLeadDrawerContent } from '@/features/leads/components/create-lead-drawer-content';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend,
  ArcElement,
);

const tabTriggerClassName =
  'data-[state=active]:!bg-linear-to-r data-[state=active]:!from-purple-600 data-[state=active]:!to-indigo-600 data-[state=active]:!text-white data-[state=active]:!shadow-sm data-[state=inactive]:text-dark-text-secondary hover:text-white transition-colors py-2 h-auto px-4';

export default function Dashboard() {
  const forecastRef = useRef<Chart<'line'> | null>(null);
  const [tab, setTab] = useState<string>('p2d');
  const [isLeadDrawerOpen, setLeadDrawerOpen] = useState(false);

  useEffect(() => {
    const currentChart = forecastRef.current;
    return () => {
      if (currentChart) {
        currentChart.destroy();
      }
    };
  }, []);

  return (
    <>
      {/* ===== Top Heading ===== */}
      <Header className="bg-dark-card border-b border-dark-border px-8 py-4 h-auto">
        <div className="flex items-center justify-between w-full">
          <div>
            <h1 className="text-2xl font-bold">Tableau de bord</h1>
            <p className="text-sm text-dark-text-secondary">
              Bienvenue Alex. Voici ce qui se passe aujourd&apos;hui.
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher programmes, leads, lots..."
                className="bg-dark-bg border border-dark-border rounded-lg px-4 py-2 pl-10 w-96 focus:outline-none focus:border-blue-500 text-dark-text-primary"
              />
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-text-secondary" />
            </div>
            <button className="flex items-center bg-dark-border hover:bg-gray-700 px-4 py-2 rounded-lg transition-colors text-dark-text-primary">
              <FaFilter className="mr-2 inline" />
              Filtrer
            </button>
            <Drawer
              open={isLeadDrawerOpen}
              onOpenChange={setLeadDrawerOpen}
              direction="right"
            >
              <DrawerTrigger asChild>
                <button
                  id="new-btn"
                  className="flex items-center cursor-pointer bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-lg transition-all shadow-lg"
                >
                  <FaPlus className="mr-2 inline" />
                  Prospect
                </button>
              </DrawerTrigger>
              <CreateLeadDrawerContent
                open={isLeadDrawerOpen}
                onSuccess={() => setLeadDrawerOpen(false)}
                onCancel={() => setLeadDrawerOpen(false)}
                initialPipelineStage="Nouveaux prospects"
              />
            </Drawer>
            <button
              className="flex items-center bg-dark-border hover:bg-gray-700 px-4 py-2 rounded-lg transition-colors text-dark-text-primary"
              title="Personnaliser le tableau de bord"
            >
              <FaGear className="inline" />
            </button>
          </div>
        </div>
      </Header>

      {/* ===== Main ===== */}
      <Main className="flex-1 p-8 overflow-y-auto no-scrollbar">
        <Tabs value={tab} onValueChange={setTab} defaultValue="p2d">
          <section id="role-toggle-section" className="mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-sm text-dark-text-secondary">
                  Vue du tableau de bord :
                </span>
                <TabsList className="bg-dark-card border border-dark-border p-1">
                  <TabsTrigger value="p2d" className={tabTriggerClassName}>
                    Direction
                  </TabsTrigger>
                  <TabsTrigger value="gestion" className={tabTriggerClassName}>
                    Gestion
                  </TabsTrigger>
                  <TabsTrigger value="ventes" className={tabTriggerClassName}>
                    Ventes
                  </TabsTrigger>
                  <TabsTrigger
                    value="marketing"
                    className="data-[state=active]:bg-linear-to-r! data-[state=active]:from-orange-500! data-[state=active]:to-pink-600! data-[state=active]:text-white! data-[state=active]:shadow-sm! data-[state=inactive]:text-dark-text-secondary hover:text-white transition-colors py-2 h-auto px-4"
                  >
                    Marketing
                  </TabsTrigger>
                </TabsList>
              </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 bg-dark-card rounded-lg px-3 py-2 border border-dark-border">
                <FaDesktop className="text-blue-400 inline" />
                <span className="text-xs text-dark-text-secondary">
                  Vue Bureau
                </span>
                <button
                  id="tablet-mode"
                  className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Passer à Tablette
                </button>
              </div>
              <button
                className="bg-dark-border hover:bg-gray-700 px-3 py-2 rounded-lg text-xs transition-colors group text-dark-text-primary"
                title="Personnaliser la disposition"
              >
                <FaArrowsAlt className="mr-1 inline group-hover:scale-110 transition-transform" />
                Personnaliser
              </button>
            </div>
          </div>
          </section>

          <TabsContent value="p2d" className="mt-0">
            <DirectionView />
          </TabsContent>

          <TabsContent value="gestion" className="mt-0">
            <GestionView />
          </TabsContent>

          <TabsContent value="ventes" className="mt-0">
            <SalesView />
          </TabsContent>

          <TabsContent value="marketing" className="mt-0">
            <MarketingView />
          </TabsContent>
        </Tabs>
      </Main>
    </>
  );
}
