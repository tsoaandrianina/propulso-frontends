import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { useProgramProblemsQuery, useProgramQuery } from '@/hooks/api/query/use-programs';
import type { ProgramProblemResponse } from '@/features/programs/services';
import { Badge } from '@workspace/ui/components/badge';
import { Button } from '@workspace/ui/components/button';
import { Skeleton } from '@workspace/ui/components/skeleton';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useEffect } from 'react';
import { FaArrowLeft, FaExclamationTriangle, FaExclamationCircle, FaCheckCircle } from 'react-icons/fa';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const PROBLEM_LABELS: Record<ProgramProblemResponse['type'], string> = {
  LOW_SALES_CONSTRUCTION: 'Ventes insuffisantes en phase de construction',
  LOW_SALES_DELIVERY_CRITICAL: 'Ventes critiques avant livraison',
  LOW_SALES_DELIVERY_WARNING: 'Ventes en retard avant livraison',
};

const PROBLEM_DESCRIPTIONS: Record<ProgramProblemResponse['type'], (p: ProgramProblemResponse) => string> = {
  LOW_SALES_CONSTRUCTION: (p) =>
    `Le programme est en phase « ${p.constructionPhase} » avec seulement ${p.soldPercent.toFixed(1)} % des unités vendues. Le seuil minimal est de ${p.threshold} %.`,
  LOW_SALES_DELIVERY_CRITICAL: (p) =>
    `La livraison approche dans moins de 3 mois${p.deliveryDate ? ` (${format(new Date(p.deliveryDate), 'd MMMM yyyy', { locale: fr })})` : ''} et seulement ${p.soldPercent.toFixed(1)} % des unités sont vendues. Le seuil requis est de ${p.threshold} %.`,
  LOW_SALES_DELIVERY_WARNING: (p) =>
    `La livraison est prévue dans moins de 6 mois${p.deliveryDate ? ` (${format(new Date(p.deliveryDate), 'd MMMM yyyy', { locale: fr })})` : ''} et seulement ${p.soldPercent.toFixed(1)} % des unités sont vendues. Le seuil recommandé est de ${p.threshold} %.`,
};

function ProblemCard({ problem }: { problem: ProgramProblemResponse }) {
  const isCritical = problem.severity === 'critical';
  return (
    <div className={`rounded-2xl border p-5 space-y-3 ${isCritical ? 'border-red-500/30 bg-red-500/5' : 'border-amber-500/30 bg-amber-500/5'}`}>
      <div className="flex items-start gap-3">
        <div className={`mt-0.5 shrink-0 text-lg ${isCritical ? 'text-red-400' : 'text-amber-400'}`}>
          {isCritical ? <FaExclamationCircle /> : <FaExclamationTriangle />}
        </div>
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-dark-text-primary">
              {PROBLEM_LABELS[problem.type]}
            </span>
            <Badge
              variant="outline"
              className={isCritical ? 'border-red-500/40 text-red-400' : 'border-amber-500/40 text-amber-400'}
            >
              {isCritical ? 'Critique' : 'Attention'}
            </Badge>
          </div>
          <p className="text-sm text-dark-text-secondary">
            {PROBLEM_DESCRIPTIONS[problem.type](problem)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4 pt-1">
        <div className="flex-1 rounded-xl bg-dark-bg/50 p-3">
          <div className="text-xs text-dark-text-secondary">Taux de vente actuel</div>
          <div className={`text-lg font-bold ${isCritical ? 'text-red-400' : 'text-amber-400'}`}>
            {problem.soldPercent.toFixed(1)} %
          </div>
        </div>
        <div className="flex-1 rounded-xl bg-dark-bg/50 p-3">
          <div className="text-xs text-dark-text-secondary">Seuil requis</div>
          <div className="text-lg font-bold text-dark-text-primary">{problem.threshold} %</div>
        </div>
        <div className="flex-1 rounded-xl bg-dark-bg/50 p-3">
          <div className="text-xs text-dark-text-secondary">Écart</div>
          <div className={`text-lg font-bold ${isCritical ? 'text-red-400' : 'text-amber-400'}`}>
            -{(problem.threshold - problem.soldPercent).toFixed(1)} pts
          </div>
        </div>
      </div>
    </div>
  );
}

const ProgramProblems = () => {
  const { id } = useParams({
    from: '/_authenticated/programs/$id/problems',
  });
  const navigate = useNavigate();
  const { program, isLoading: programLoading } = useProgramQuery(id);
  const { problems, isLoading: problemsLoading } = useProgramProblemsQuery(id);

  const isLoading = programLoading || problemsLoading;

  useEffect(() => {
    if (program?.name) {
      document.title = `Programme - ${program.name} - Problèmes`;
    }
  }, [program?.name]);

  return (
    <>
      <Header className="bg-dark-card/80 border-b border-dark-border px-8 py-4 h-auto backdrop-blur">
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-dark-text-secondary hover:text-dark-text-primary"
          onClick={() => void navigate({ to: '/programs/$id', params: { id } })}
        >
          <FaArrowLeft />
          Retour au programme
        </Button>
      </Header>
      <Main className="relative p-8 overflow-hidden no-scrollbar">
        <div className="h-full overflow-y-auto no-scrollbar space-y-6 max-w-3xl mx-auto">
          <div className="space-y-1">
            {isLoading ? (
              <Skeleton className="h-7 w-64" />
            ) : (
              <h1 className="text-2xl font-semibold text-dark-text-primary">
                {program?.name ?? '—'}
              </h1>
            )}
            <p className="text-sm text-dark-text-secondary">
              Analyse des problèmes détectés sur ce programme.
            </p>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-36 w-full rounded-2xl" />
              ))}
            </div>
          ) : problems.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dark-border bg-dark-card p-12 text-center">
              <FaCheckCircle className="text-4xl text-emerald-400" />
              <div className="text-base font-semibold text-dark-text-primary">
                Aucun problème détecté
              </div>
              <p className="text-sm text-dark-text-secondary">
                Ce programme ne présente actuellement aucun problème de santé.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {problems.map((problem, index) => (
                <ProblemCard key={`${problem.type}-${index}`} problem={problem} />
              ))}
            </div>
          )}
        </div>
      </Main>
    </>
  );
};

export default ProgramProblems;
