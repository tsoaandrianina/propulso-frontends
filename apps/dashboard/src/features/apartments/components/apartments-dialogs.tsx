'use client';

import { useApartments } from '../context/apartments-context';
import { ApartmentsActionDialog } from './apartments-action-dialog';
import { ApartmentsDeleteDialog } from './apartments-delete-dialog';
import { ApartmentsImportDialog } from './apartments-import-dialog';

export function ApartmentsDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useApartments();

  return (
    <>
      <ApartmentsActionDialog
        key="apartment-add"
        open={open === 'add'}
        onOpenChange={() => setOpen('add')}
      />

      <ApartmentsImportDialog
        key="apartment-import"
        open={open === 'import'}
        onOpenChange={() => setOpen('import')}
      />

      {currentRow && (
        <>
          <ApartmentsActionDialog
            key={`apartment-edit-${currentRow.id}`}
            open={open === 'edit'}
            onOpenChange={() => {
              setOpen('edit');
              setTimeout(() => {
                setCurrentRow(null);
              }, 500);
            }}
            currentRow={currentRow}
            currentApartment={currentRow}
          />

          <ApartmentsDeleteDialog
            key={`apartment-delete-${currentRow.id}`}
            open={open === 'delete'}
            onOpenChange={() => {
              setOpen('delete');
              setTimeout(() => {
                setCurrentRow(null);
              }, 500);
            }}
            currentRow={currentRow}
          />
        </>
      )}
    </>
  );
}
