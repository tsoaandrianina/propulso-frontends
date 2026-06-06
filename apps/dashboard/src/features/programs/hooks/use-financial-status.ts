import { useAuth } from '@/hooks/use-auth';
import { useUiPreferencesStore } from '@/stores/ui-preferences-store';

export const useFinancialStatus = () => {
    const { user } = useAuth();
    const canToggleFinancialStatus = user?.role?.toUpperCase() === 'MANAGER';
    const showFinancialStatus = useUiPreferencesStore((state) => state.showFinancialStatus);
    const setShowFinancialStatus = useUiPreferencesStore(
        (state) => state.setShowFinancialStatus,
    );

    const toggleFinancialStatus = () => {
        if (!canToggleFinancialStatus) return;
        setShowFinancialStatus(!showFinancialStatus);
    };

    return {
        showFinancialStatus,
        setShowFinancialStatus,
        toggleFinancialStatus,
        canToggleFinancialStatus,
    };
};
