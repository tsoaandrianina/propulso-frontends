 'use client';

 import { useSaveLead } from '@/hooks/api/mutation/use-lead';
 import { handleAxiosFormError } from '@/utils';
 import { zodResolver } from '@hookform/resolvers/zod';
 import { IconLoader2, IconPhoto } from '@tabler/icons-react';
 import { Button } from '@workspace/ui/components/button';
 import FileDropZone from '@workspace/ui/components/FileDropZone';
 import {
   Form,
   FormControl,
   FormField,
   FormItem,
   FormLabel,
   FormMessage,
 } from '@workspace/ui/components/form';
 import { Input } from '@workspace/ui/components/input';
 import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
 } from '@workspace/ui/components/select';
 import { Textarea } from '@workspace/ui/components/textarea';
import { cn } from '@workspace/ui/lib/utils';
import { useEffect, type ComponentType, type ReactNode } from 'react';
 import { useForm } from 'react-hook-form';
 import { toast } from 'sonner';
 import { contactFormSchema, type Contact, type ContactForm } from '../schemas';

 interface Props {
   currentRow?: Contact;
   open?: boolean;
   onSuccess?: () => void;
   bodyClassName?: string;
  footerWrapper?: ComponentType<{ children: ReactNode }>;
   formId?: string;
 }

 const CIVILITY_OPTIONS = [
   { label: 'Monsieur', value: 'Mr' },
   { label: 'Madame', value: 'Mrs' },
   { label: 'Mademoiselle', value: 'Miss' },
 ] as const;

 const TYPE_OPTIONS = [
   { label: 'Personne', value: 'person' },
   { label: 'Entreprise', value: 'company' },
 ] as const;

const DefaultFooter = ({ children }: { children: ReactNode }) => <>{children}</>;

 export function LeadForm({
   currentRow,
   open,
   onSuccess,
   bodyClassName,
   footerWrapper: FooterWrapper = DefaultFooter,
   formId = 'lead-form',
 }: Props) {
   const isEdit = !!currentRow;
   const saveLead = useSaveLead({ id: currentRow?.id });

   const form = useForm<ContactForm>({
     resolver: zodResolver(contactFormSchema),
     defaultValues: isEdit && currentRow
       ? {
           type: currentRow.type || 'person',
           email: currentRow.email || '',
           phone: currentRow.phone || '',
           // Address fields (from nested address object)
           street: currentRow.address?.street || '',
           city: currentRow.address?.city || '',
           zip: currentRow.address?.zip || '',
           country: currentRow.address?.country || '',
           // Person fields (from nested person object)
           firstName: currentRow.person?.firstName || '',
           lastName: currentRow.person?.lastName || '',
           civility: currentRow.person?.civility || '',
           // Company fields (from nested company object - only name, website, logo, description)
           companyName: currentRow.company?.name || '',
           companyWebsite: currentRow.company?.website || '',
           companyDescription: currentRow.company?.description || '',
           companyLogo: currentRow.company?.logo || null,
           isEdit,
         }
       : {
           type: 'person',
           email: '',
           phone: '',
           street: '',
           city: '',
           zip: '',
           country: '',
           firstName: '',
           lastName: '',
           civility: '',
           companyName: '',
           companyWebsite: '',
           companyDescription: '',
           companyLogo: null,
           isEdit,
         },
   });

   useEffect(() => {
     if (open === false) {
       form.reset();
     }
   }, [open, form]);

   const onSubmit = (values: ContactForm) => {
     saveLead.mutate(values, {
       onSuccess: () => {
         form.reset();
         onSuccess?.();

         toast.success(
           <div className="flex items-center gap-2">
             <span>Lead {isEdit ? 'modifié' : 'créé'} avec succès !</span>
           </div>,
         );
       },
       onError: (error: Error) => {
         handleAxiosFormError(error, form);
       },
     });
   };

   return (
     <>
      <div className={cn('flex-1 overflow-y-auto scrollbar-thin', bodyClassName)}>
         <Form {...form}>
           <form
             id={formId}
             onSubmit={form.handleSubmit(onSubmit)}
             className="space-y-4 p-0.5"
           >
             {/* Type de contact */}
             <div className="space-y-4">
               <FormField
                 control={form.control}
                 name="type"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Type de contact</FormLabel>
                     <Select
                       onValueChange={field.onChange}
                       value={field.value || 'person'}
                     >
                       <FormControl>
                         <SelectTrigger>
                           <SelectValue placeholder="Sélectionner un type" />
                         </SelectTrigger>
                       </FormControl>
                       <SelectContent>
                         {TYPE_OPTIONS.map((option) => (
                           <SelectItem key={option.value} value={option.value}>
                             {option.label}
                           </SelectItem>
                         ))}
                       </SelectContent>
                     </Select>
                     <FormMessage />
                   </FormItem>
                 )}
               />
             </div>

             {/* Informations communes */}
             <div className="space-y-4">
               <h3 className="text-sm font-semibold text-muted-foreground">
                 Informations de contact
               </h3>

               <FormField
                 control={form.control}
                 name="email"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Email</FormLabel>
                     <FormControl>
                       <Input
                         type="email"
                         placeholder="john.doe@example.com"
                         {...field}
                       />
                     </FormControl>
                     <FormMessage />
                   </FormItem>
                 )}
               />

               <FormField
                 control={form.control}
                 name="phone"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Téléphone</FormLabel>
                     <FormControl>
                       <Input
                         placeholder="+1234567890"
                         autoComplete="off"
                         {...field}
                       />
                     </FormControl>
                     <FormMessage />
                   </FormItem>
                 )}
               />
             </div>

             {/* Informations personnelles (uniquement si type = 'person') */}
             {form.watch('type') === 'person' && (
               <div className="space-y-4">
                 <h3 className="text-sm font-semibold text-muted-foreground">
                   Informations personnelles
                 </h3>

                 <div className="grid grid-cols-2 gap-4">
                   <FormField
                     control={form.control}
                     name="firstName"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>Prénom</FormLabel>
                         <FormControl>
                           <Input
                             placeholder="John"
                             autoComplete="off"
                             {...field}
                           />
                         </FormControl>
                         <FormMessage />
                       </FormItem>
                     )}
                   />
                   <FormField
                     control={form.control}
                     name="lastName"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>Nom</FormLabel>
                         <FormControl>
                           <Input
                             placeholder="Doe"
                             autoComplete="off"
                             {...field}
                           />
                         </FormControl>
                         <FormMessage />
                       </FormItem>
                     )}
                   />
                 </div>

                 <FormField
                   control={form.control}
                   name="civility"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Civilité</FormLabel>
                       <Select
                         onValueChange={field.onChange}
                         value={field.value || ''}
                       >
                         <FormControl>
                           <SelectTrigger>
                             <SelectValue placeholder="Sélectionner une civilité" />
                           </SelectTrigger>
                         </FormControl>
                         <SelectContent>
                           {CIVILITY_OPTIONS.map((option) => (
                             <SelectItem key={option.value} value={option.value}>
                               {option.label}
                             </SelectItem>
                           ))}
                         </SelectContent>
                       </Select>
                       <FormMessage />
                     </FormItem>
                   )}
                 />
               </div>
             )}

             {/* Adresse */}
             <div className="space-y-4">
               <h3 className="text-sm font-semibold text-muted-foreground">
                 Adresse
               </h3>

               <FormField
                 control={form.control}
                 name="street"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Rue</FormLabel>
                     <FormControl>
                       <Input
                         placeholder="123 Main Street"
                         autoComplete="off"
                         {...field}
                       />
                     </FormControl>
                     <FormMessage />
                   </FormItem>
                 )}
               />

               <div className="grid grid-cols-3 gap-4">
                 <FormField
                   control={form.control}
                   name="city"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Ville</FormLabel>
                       <FormControl>
                         <Input
                           placeholder="Paris"
                           autoComplete="off"
                           {...field}
                         />
                       </FormControl>
                       <FormMessage />
                     </FormItem>
                   )}
                 />
                 <FormField
                   control={form.control}
                   name="zip"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Code postal</FormLabel>
                       <FormControl>
                         <Input
                           placeholder="75001"
                           autoComplete="off"
                           {...field}
                         />
                       </FormControl>
                       <FormMessage />
                     </FormItem>
                   )}
                 />
                 <FormField
                   control={form.control}
                   name="country"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Pays</FormLabel>
                       <FormControl>
                         <Input
                           placeholder="France"
                           autoComplete="off"
                           {...field}
                         />
                       </FormControl>
                       <FormMessage />
                     </FormItem>
                   )}
                 />
               </div>
             </div>

             {/* Entreprise (optionnel - seulement si type = 'company') */}
             {form.watch('type') === 'company' && (
               <div className="space-y-4">
                 <h3 className="text-sm font-semibold text-muted-foreground">
                   Informations entreprise
                 </h3>

                 <FormField
                   control={form.control}
                   name="companyName"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Nom de l&apos;entreprise</FormLabel>
                       <FormControl>
                         <Input
                           placeholder="Acme Corp"
                           autoComplete="off"
                           {...field}
                         />
                       </FormControl>
                       <FormMessage />
                     </FormItem>
                   )}
                 />

                 <FormField
                   control={form.control}
                   name="companyWebsite"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Site web</FormLabel>
                       <FormControl>
                         <Input
                           type="url"
                           placeholder="https://www.acme.com"
                           autoComplete="off"
                           {...field}
                         />
                       </FormControl>
                       <FormMessage />
                     </FormItem>
                   )}
                 />

                 <FormField
                   control={form.control}
                   name="companyLogo"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Logo de l&apos;entreprise</FormLabel>
                       <FormControl>
                         <FileDropZone
                           accept="image/*"
                           maxFiles={1}
                           currentFile={field.value}
                           onFileSelect={(file) => field.onChange(file || null)}
                           icon={
                             <IconPhoto className="h-5 w-5 text-muted-foreground" />
                           }
                           placeholder="Ajouter un logo de l&apos;entreprise"
                         />
                       </FormControl>
                       <FormMessage />
                     </FormItem>
                   )}
                 />
                 <FormField
                   control={form.control}
                   name="companyDescription"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Description</FormLabel>
                       <FormControl>
                         <Textarea
                           placeholder="Description de l'entreprise..."
                           rows={3}
                           {...field}
                         />
                       </FormControl>
                       <FormMessage />
                     </FormItem>
                   )}
                 />
               </div>
             )}
           </form>
         </Form>
       </div>
       <FooterWrapper>
         <Button
           type="submit"
           form={formId}
           disabled={saveLead.isPending}
         >
           {saveLead.isPending && (
             <IconLoader2 className="animate-spin mr-2 h-4 w-4 text-white" />
           )}
           {saveLead.isPending ? 'Enregistrement...' : 'Enregistrer'}
         </Button>
       </FooterWrapper>
     </>
   );
 }
