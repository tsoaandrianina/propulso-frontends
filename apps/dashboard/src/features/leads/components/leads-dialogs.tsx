import { useLeads } from "../context/leads-context"
import { LeadsActionDialog } from "./leads-action-dialog"
import { LeadsDeleteDialog } from "./leads-delete-dialog"
import { LeadsInviteDialog } from "./leads-invite-dialog"

export function LeadsDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useLeads()
  return (
    <>
      <LeadsActionDialog
        key='lead-add'
        open={open === 'add'}
        onOpenChange={() => setOpen('add')}
      />

      <LeadsInviteDialog
        key='lead-invite'
        open={open === 'invite'}
        onOpenChange={() => setOpen('invite')}
      />

      {currentRow && (
        <>
          <LeadsActionDialog
            key={`lead-edit-${currentRow.id}`}
            open={open === 'edit'}
            onOpenChange={() => {
              setOpen('edit')
              setTimeout(() => {
                setCurrentRow(null)
              }, 500)
            }}
            currentRow={currentRow}
          />

          <LeadsDeleteDialog
            key={`lead-delete-${currentRow.id}`}
            open={open === 'delete'}
            onOpenChange={() => {
              setOpen('delete')
              setTimeout(() => {
                setCurrentRow(null)
              }, 500)
            }}
            currentRow={currentRow}
          />
        </>
      )}
    </>
  )
}
