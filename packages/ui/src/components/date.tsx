"use client";

import { CalendarIcon } from "@radix-ui/react-icons";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import * as React from "react";

import { Button } from "@workspace/ui/components/button";
import { Calendar } from "@workspace/ui/components/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@workspace/ui/components/popover";
import { ScrollArea, ScrollBar } from "@workspace/ui/components/scroll-area";
import { cn } from "@workspace/ui/lib/utils";

type DatePickerProps = {
  value?: Date;
  onChange?: (date?: Date) => void;
  className?: string;
  placeholder?: string;
  autoFocus?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabledDays?: React.ComponentProps<typeof Calendar>['disabled'];
}

export function DatePicker({
  value,
  onChange,
  className,
  placeholder = "Sélectionner une date",
  autoFocus = false,
  open,
  onOpenChange,
  disabledDays,
}: DatePickerProps) {
  const [date, setDate] = React.useState<Date | undefined>(value);
  const [isOpen, setIsOpen] = React.useState(false);
  const isControlled = value !== undefined;
  const currentDate = isControlled ? value : date;
  const isOpenControlled = open !== undefined;
  const currentOpen = isOpenControlled ? open : isOpen;

  const setDateValue = (nextDate: Date | undefined) => {
    if (!isControlled) {
      setDate(nextDate);
    }
    onChange?.(nextDate);
    if (!isOpenControlled) {
      setIsOpen(false);
    }
    onOpenChange?.(false);
  };

  React.useEffect(() => {
    if (value !== undefined) {
      setDate(value);
    }
  }, [value]);

  return (
    <Popover
      open={currentOpen}
      onOpenChange={(nextOpen) => {
        if (!isOpenControlled) {
          setIsOpen(nextOpen);
        }
        onOpenChange?.(nextOpen);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !currentDate && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {currentDate ? (
            format(currentDate, "dd/MM/yyyy", { locale: fr })
          ) : (
            <span>{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="single"
          selected={currentDate}
          onSelect={setDateValue}
          autoFocus={autoFocus}
          disabled={disabledDays}
        />
      </PopoverContent>
    </Popover>
  );
}

type DateTimePickerProps = {
  value?: Date;
  onChange?: (date?: Date) => void;
  className?: string;
  placeholder?: string;
  autoFocus?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Only allow business days (Mon-Fri) and business hours (8-19) */
  businessOnly?: boolean;
}

const BUSINESS_HOUR_START = 8;
const BUSINESS_HOUR_END = 19;

export function DateTimePicker24h({
  value,
  onChange,
  className,
  placeholder = "MM/DD/YYYY HH:mm",
  autoFocus = false,
  open,
  onOpenChange,
  businessOnly = false,
}: DateTimePickerProps) {
  const [date, setDate] = React.useState<Date | undefined>(value);
  const [isOpen, setIsOpen] = React.useState(false);
  const isControlled = value !== undefined;
  const currentDate = isControlled ? value : date;
  const isOpenControlled = open !== undefined;
  const currentOpen = isOpenControlled ? open : isOpen;

  const hours = businessOnly
    ? Array.from({ length: BUSINESS_HOUR_END - BUSINESS_HOUR_START + 1 }, (_, i) => i + BUSINESS_HOUR_START)
    : Array.from({ length: 24 }, (_, i) => i);
  const updateValue = (nextDate: Date | undefined) => {
    if (!isControlled) {
      setDate(nextDate);
    }
    onChange?.(nextDate);
  };

  const closePopover = () => {
    if (!isOpenControlled) {
      setIsOpen(false);
    }
    onOpenChange?.(false);
  };

  React.useEffect(() => {
    if (value !== undefined) {
      setDate(value);
    }
  }, [value]);

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      const nextDate = new Date(selectedDate);
      if (currentDate) {
        const hour = currentDate.getHours();
        if (businessOnly && (hour < BUSINESS_HOUR_START || hour > BUSINESS_HOUR_END)) {
          nextDate.setHours(BUSINESS_HOUR_START, 0);
        } else {
          nextDate.setHours(hour, currentDate.getMinutes());
        }
      } else if (businessOnly) {
        nextDate.setHours(BUSINESS_HOUR_START, 0);
      }
      updateValue(nextDate);
    }
  };

  const handleTimeChange = (
    type: "hour" | "minute",
    value: string
  ) => {
    const baseDate = currentDate ?? new Date();
    if (baseDate) {
      const newDate = new Date(baseDate);
      if (type === "hour") {
        newDate.setHours(parseInt(value));
      } else if (type === "minute") {
        newDate.setMinutes(parseInt(value));
      }
      updateValue(newDate);
    }
  };

  return (
    <Popover
      open={currentOpen}
      onOpenChange={(nextOpen) => {
        if (!isOpenControlled) {
          setIsOpen(nextOpen);
        }
        onOpenChange?.(nextOpen);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !currentDate && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {currentDate ? (
            format(currentDate, "MM/dd/yyyy HH:mm")
          ) : (
            <span>{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <div className="sm:flex">
          <Calendar
            mode="single"
            selected={currentDate}
            onSelect={handleDateSelect}
            autoFocus={autoFocus}
            {...(businessOnly ? { disabled: { dayOfWeek: [0, 6] } } : {})}
          />
          <div className="flex flex-col sm:flex-row sm:h-[300px] divide-y sm:divide-y-0 sm:divide-x">
            <ScrollArea className="w-64 sm:w-auto">
              <div className="flex sm:flex-col p-2">
                {hours.reverse().map((hour) => (
                  <Button
                    key={hour}
                    size="icon"
                    variant={currentDate && currentDate.getHours() === hour ? "default" : "ghost"}
                    className="sm:w-full shrink-0 aspect-square"
                    onClick={() => handleTimeChange("hour", hour.toString())}
                  >
                    {hour}
                  </Button>
                ))}
              </div>
              <ScrollBar orientation="horizontal" className="sm:hidden" />
            </ScrollArea>
            <ScrollArea className="w-64 sm:w-auto">
              <div className="flex sm:flex-col p-2">
                {Array.from({ length: 12 }, (_, i) => i * 5).map((minute) => (
                  <Button
                    key={minute}
                    size="icon"
                    variant={currentDate && currentDate.getMinutes() === minute ? "default" : "ghost"}
                    className="sm:w-full shrink-0 aspect-square"
                    onClick={() => handleTimeChange("minute", minute.toString())}
                  >
                    {minute.toString().padStart(2, '0')}
                  </Button>
                ))}
              </div>
              <ScrollBar orientation="horizontal" className="sm:hidden" />
            </ScrollArea>
          </div>
        </div>
        <div className="p-3 pt-0 flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={closePopover}
          >
            Fermer
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="flex-1"
            onClick={() => {
              updateValue(undefined);
              closePopover();
            }}
          >
            Effacer
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}