'use client';

import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { FaCodeCompare, FaFilePdf } from 'react-icons/fa6';
import { FinancialPulseSection } from './components/financial-pulse-section';
import { StockDepletionSection } from './components/stock-depletion-section';
import { SecondaryMetricsSection } from './components/secondary-metrics-section';
import { DetailedMetricsSection } from './components/detailed-metrics-section';
import { ProgramBreakdownSection } from './components/program-breakdown-section';
import { periodOptions } from './data/constants';

export default function AnalysisReporting() {
  return (
    <>
      {/* ===== Top Heading ===== */}
      <Header className="bg-dark-card border-b border-dark-border px-8 py-4 sticky top-0 z-40 h-auto">
        <div className="flex items-center justify-between w-full">
          <div>
            <h1 className="text-2xl font-bold">Rapport de Performance</h1>
            <p className="text-sm text-dark-text-secondary">
              Tableau de Bord Exécutif · Intelligence Financière & Commerciale
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <select aria-label="Select reporting period" className="bg-dark-bg border border-dark-border rounded-lg px-4 py-2 pr-10 focus:outline-none focus:border-blue-500 text-sm appearance-none cursor-pointer text-white">
                {periodOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <i className="fa-solid fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-dark-text-secondary text-xs pointer-events-none"></i>
            </div>
            <button className="bg-dark-bg hover:bg-dark-border border border-dark-border text-dark-text-primary px-4 py-2 rounded-lg transition-all">
              <FaCodeCompare className="mr-2 inline" />
              vs N-1
            </button>
            <button className="bg-linear-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white px-6 py-2 rounded-lg transition-all shadow-lg">
              <FaFilePdf className="mr-2 inline" />
              Exporter PDF (Format Banque)
            </button>
          </div>
        </div>
      </Header>

      {/* ===== Main ===== */}
      <Main className="flex-1 p-8 overflow-y-auto no-scrollbar">
        <FinancialPulseSection />
        <StockDepletionSection />
        <SecondaryMetricsSection />
        <DetailedMetricsSection />
        <ProgramBreakdownSection />
      </Main>
    </>
  );
}

