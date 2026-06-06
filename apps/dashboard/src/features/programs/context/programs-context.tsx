import useDialogState from '@workspace/ui/hooks/use-dialog-state';
import React, { useState } from 'react';
import { type Program } from '../schemas';

type ProgramsDialogType = 'invite' | 'add' | 'edit' | 'delete';

interface ProgramsContextType {
  open: ProgramsDialogType | null;
  setOpen: (str: ProgramsDialogType | null) => void;
  currentRow: Program | null;
  setCurrentRow: React.Dispatch<React.SetStateAction<Program | null>>;
}

const ProgramsContext = React.createContext<ProgramsContextType | null>(null);

interface Props {
  children: React.ReactNode;
}

export default function ProgramsProvider({ children }: Props) {
  const [open, setOpen] = useDialogState<ProgramsDialogType>(null);
  const [currentRow, setCurrentRow] = useState<Program | null>(null);

  return (
    <ProgramsContext
      value={{
        open,
        setOpen,
        currentRow,
        setCurrentRow,
      }}
    >
      {children}
    </ProgramsContext>
  );
}

export const usePrograms = () => {
  const programsContext = React.useContext(ProgramsContext);

  if (!programsContext) {
    throw new Error('usePrograms has to be used within <ProgramsContext>');
  }

  return programsContext;
};
