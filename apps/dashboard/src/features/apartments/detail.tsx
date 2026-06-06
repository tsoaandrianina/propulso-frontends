import { Main } from '@/components/layout/main';
import { LoadingPage } from '@/components/loading-page';
import { useApartmentQuery } from '@/hooks/api/query/use-apartment';
import { useEffect, useState } from 'react';
import { ContractModal } from './components/unit-detail-contract-modal';
import { UnitDetailEditDialog } from './components/unit-detail-edit-dialog';
import { UnitDetailHeader } from './components/unit-detail-header';
import { PricingEngineSection } from './components/unit-detail-pricing-engine';
import { TransactionHubSection } from './components/unit-detail-transaction-hub';
import { VisualAssetsSection } from './components/unit-detail-visual-assets';

export default function UnitDetail() {
  const { apartment, isLoading, isError } = useApartmentQuery({});
  const [activeView, setActiveView] = useState<'2d' | '3d' | 'view'>('2d');
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    if (apartment?.ref) {
      const programName = apartment.program?.name;
      document.title = programName
        ? `Lot - ${apartment.ref} - ${programName}`
        : `Lot - ${apartment.ref}`;
    }
  }, [apartment?.ref, apartment?.program?.name]);

  if (isLoading) {
    return (
      <Main className="flex h-dvh items-center justify-center">
        <LoadingPage />
      </Main>
    );
  }

  if (isError || !apartment) {
    return (
      <Main>
        <div className="flex items-center justify-center h-64">
          <div className="text-red-400">
            Erreur lors du chargement de l&apos;unité
          </div>
        </div>
      </Main>
    );
  }

  return (
    <>
      <UnitDetailHeader
        apartment={apartment}
        onEditClick={() => setIsEditModalOpen(true)}
      />

      <Main className="no-scrollbar p-8 overflow-y-auto h-dvh">
        <div className="grid grid-cols-10 gap-6">
          <VisualAssetsSection
            activeView={activeView}
            onViewChange={setActiveView}
            apartment={apartment}
          />
          <PricingEngineSection apartment={apartment} />
          <TransactionHubSection
            apartment={apartment}
            onGenerateContract={() => setIsContractModalOpen(true)}
          />
        </div>
      </Main>

      <ContractModal
        open={isContractModalOpen}
        onOpenChange={setIsContractModalOpen}
        apartment={apartment}
      />

      <UnitDetailEditDialog
        apartment={apartment}
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
      />
    </>
  );
}
