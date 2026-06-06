import * as React from "react"
import _CurrencyInput, {
  type CurrencyInputProps,
} from "react-currency-input-field"

const CurrencyInput =
  _CurrencyInput as unknown as React.FC<CurrencyInputProps>

import { cn } from "@workspace/ui/lib/utils"

type MoneyInputProps = {
  value?: number | null
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  currency?: string
  locale?: string
  placeholder?: string
  className?: string
  disabled?: boolean
}

function MoneyInput({
  value,
  onValueChange,
  min,
  max,
  currency = "EUR",
  locale = "fr-FR",
  placeholder = "0,00 €",
  className,
  disabled = false,
}: MoneyInputProps) {
  const intlConfig = React.useMemo(
    () => ({ locale, currency }),
    [locale, currency]
  )

  const timerRef = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const onValueChangeRef = React.useRef(onValueChange)
  onValueChangeRef.current = onValueChange

  const clamp = (v: number) => {
    if (min != null && v < min) return min
    if (max != null && v > max) return max
    return v
  }

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleValueChange = (
    _raw: string | undefined,
    _name?: string,
    values?: { float: number | null }
  ) => {
    const parsed = values?.float ?? null
    const clamped = parsed != null ? clamp(parsed) : null
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      onValueChangeRef.current?.(clamped)
    }, 500)
  }

  return (
    <CurrencyInput
      className={cn(
        "w-full border-b border-white/30 bg-transparent pb-2 text-xs font-medium text-white outline-none",
        className
      )}
      placeholder={placeholder}
      defaultValue={value ?? undefined}
      onValueChange={handleValueChange}
      intlConfig={intlConfig}
      decimalsLimit={2}
      disabled={disabled}
    />
  )
}

export { MoneyInput }
