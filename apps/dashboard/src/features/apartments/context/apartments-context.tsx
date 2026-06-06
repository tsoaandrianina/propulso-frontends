import useDialogState from '@workspace/ui/hooks/use-dialog-state';
import React, { useState } from 'react';
import { type Apartment } from '../schemas';

type ApartmentsDialogType = 'add' | 'edit' | 'delete' | 'import';

interface ApartmentsContextType {
  open: ApartmentsDialogType | null;
  setOpen: (str: ApartmentsDialogType | null) => void;
  currentRow: Apartment | null;
  setCurrentRow: React.Dispatch<React.SetStateAction<Apartment | null>>;
}

const ApartmentsContext = React.createContext<ApartmentsContextType | null>(null);

interface Props {
  children: React.ReactNode;
}

export default function ApartmentsProvider({ children }: Props) {
  const [open, setOpen] = useDialogState<ApartmentsDialogType>(null);
  const [currentRow, setCurrentRow] = useState<Apartment | null>(null);

  return (
    <ApartmentsContext value={{ open, setOpen, currentRow, setCurrentRow }}>
      {children}
    </ApartmentsContext>
  );
}

export const useApartments = () => {
  const apartmentsContext = React.useContext(ApartmentsContext);

  if (!apartmentsContext) {
    throw new Error('useApartments has to be used within <ApartmentsContext>');
  }

  return apartmentsContext;
};
