import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@workspace/ui/components/sheet';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
};

export function UploadFileSheet({ open, onOpenChange, title }: Props) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="bg-dark-card border-dark-border text-white sm:max-w-md">
        <SheetHeader className="border-b border-dark-border">
          <SheetTitle className="text-white">Ajouter un fichier</SheetTitle>
          <SheetDescription className="text-dark-text-secondary">
            Renseignez les informations puis ajoutez votre document.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 px-4">
          {/* <div className="space-y-2">
            <label className="text-sm text-white/90">Client</label>
            <Input className="border-dark-border bg-dark-bg text-white" placeholder="Nouveau client" />
          </div> */}

          {/* <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm text-white/90">Prénom</label>
              <Input className="border-dark-border bg-dark-bg text-white" placeholder="Jean" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-white/90">Nom</label>
              <Input className="border-dark-border bg-dark-bg text-white" placeholder="Dupont" />
            </div>
          </div> */}

          {/* <div className="space-y-2">
            <label className="text-sm text-white/90">Email</label>
            <Input
              className="border-dark-border bg-dark-bg text-white"
              placeholder="jean.dupont@email.com"
              type="email"
            />
          </div> */}

          <div className="space-y-2">
            <label className="text-sm text-white/90">Document</label>
            <Input className="border-dark-border bg-dark-bg text-white" type="file" />
          </div>

          <div className="text-xs text-dark-text-secondary">
            Document pour: <span className="text-white/90">{title}</span>
          </div>
        </div>

        <SheetFooter className="border-t border-dark-border">
          <div className="flex w-full items-center justify-end gap-2">
            <Button variant="secondary" className="bg-dark-bg text-white hover:bg-dark-bg/80" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-600/90">Ajouter</Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

