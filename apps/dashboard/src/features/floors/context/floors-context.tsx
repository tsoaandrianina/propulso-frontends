import useDialogState from '@workspace/ui/hooks/use-dialog-state';
import React, { useState } from 'react';
import { type Floor } from '../schemas';

type FloorsDialogType = 'add' | 'edit' | 'delete';

interface FloorsContextType {
  open: FloorsDialogType | null;
  setOpen: (str: FloorsDialogType | null) => void;
  currentRow: Floor | null;
  setCurrentRow: React.Dispatch<React.SetStateAction<Floor | null>>;
}

const FloorsContext = React.createContext<FloorsContextType | null>(null);

interface Props {
  children: React.ReactNode;
}

export default function FloorsProvider({ children }: Props) {
  const [open, setOpen] = useDialogState<FloorsDialogType>(null);
  const [currentRow, setCurrentRow] = useState<Floor | null>(null);

  return (
    <FloorsContext value={{ open, setOpen, currentRow, setCurrentRow }}>
      {children}
    </FloorsContext>
  );
}

export const useFloors = () => {
  const floorsContext = React.useContext(FloorsContext);

  if (!floorsContext) {
    throw new Error('useFloors has to be used within <FloorsContext>');
  }

  return floorsContext;
};
