import { useFloors } from "../context/floors-context"
import { FloorsActionDialog } from "./floors-action-dialog"
import { FloorsDeleteDialog } from "./floors-delete-dialog"


export function FloorsDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useFloors()
  return (
    <>
      <FloorsActionDialog
        key='floor-add'
        open={open === 'add'}
        onOpenChange={() => setOpen('add')}
      />

      {currentRow && (
        <>
          <FloorsActionDialog
            key={`floor-edit-${currentRow.id}`}
            open={open === 'edit'}
            onOpenChange={() => {
              setOpen('edit')
              setTimeout(() => {
                setCurrentRow(null)
              }, 500)
            }}
            currentRow={currentRow}
          />

          <FloorsDeleteDialog
            key={`floor-delete-${currentRow.id}`}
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
