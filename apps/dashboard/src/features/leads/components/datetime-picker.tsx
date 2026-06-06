'use client';

import React from 'react';
import DatePicker, { registerLocale } from 'react-datepicker';
import { fr } from 'date-fns/locale';
import 'react-datepicker/dist/react-datepicker.css';
import { Input } from '@workspace/ui/components/input';
import './datetime-picker.css';

// Register French locale
registerLocale('fr', fr);

interface DateTimePickerProps {
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
}

// Custom input component that uses shadcn Input
const CustomInput = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<'input'>
>(({ className, ...props }, ref) => {
  return (
    <Input
      ref={ref}
      className={className}
      {...props}
    />
  );
});
CustomInput.displayName = 'CustomInput';

export function DateTimePicker({
  value,
  onChange,
  className,
  placeholder = 'Sélectionner une date et heure',
  disabled = false,
}: DateTimePickerProps) {
  const selectedDate = value ? new Date(value) : null;

  const handleChange = (date: Date | null) => {
    if (date && onChange) {
      // Format as ISO string for datetime-local compatibility
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const formattedValue = `${year}-${month}-${day}T${hours}:${minutes}`;
      onChange(formattedValue);
    } else if (onChange) {
      onChange('');
    }
  };

  return (
    <div className="relative">
      <DatePicker
        selected={selectedDate}
        onChange={handleChange}
        showTimeSelect
        timeFormat="HH:mm"
        timeIntervals={15}
        dateFormat="dd/MM/yyyy HH:mm"
        placeholderText={placeholder}
        disabled={disabled}
        locale="fr"
        timeCaption="Heure"
        customInput={<CustomInput className={className} />}
        wrapperClassName="w-full"
      />
    </div>
  );
}

