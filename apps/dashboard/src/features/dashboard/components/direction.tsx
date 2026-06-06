import { AlertsSection } from './alerts';
import ChartsSection from './charts';
import { KPISection } from './kpis';
import ProductionTracking from './production-tracking';
import { ProgramsActivitySection } from './programs-activity';
import { NextActionSection } from './recommendations';

export function DirectionView() {
  return (
    <>
      <AlertsSection />
      <KPISection />
      <NextActionSection />
      <ChartsSection />
      <ProgramsActivitySection />
      <ProductionTracking />
    </>
  );
}

