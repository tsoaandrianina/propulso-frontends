import useDialogState from '@workspace/ui/hooks/use-dialog-state';
import React, { useState } from 'react';
import { type Contact } from '../schemas';

type LeadsDialogType = 'invite' | 'add' | 'edit' | 'delete';

interface LeadsContextType {
  open: LeadsDialogType | null;
  setOpen: (str: LeadsDialogType | null) => void;
  currentRow: Contact | null;
  setCurrentRow: React.Dispatch<React.SetStateAction<Contact | null>>;
}

const LeadsContext = React.createContext<LeadsContextType | null>(null);

interface Props {
  children: React.ReactNode;
}

export default function LeadsProvider({ children }: Props) {
  const [open, setOpen] = useDialogState<LeadsDialogType>(null);
  const [currentRow, setCurrentRow] = useState<Contact | null>(null);

  return (
    <LeadsContext value={{ open, setOpen, currentRow, setCurrentRow }}>
      {children}
    </LeadsContext>
  );
}

export const useLeads = () => {
  const leadsContext = React.useContext(LeadsContext);

  if (!leadsContext) {
    throw new Error('useLeads has to be used within <LeadsContext>');
  }

  return leadsContext;
};
