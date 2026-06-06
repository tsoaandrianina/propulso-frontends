import { AxiosError } from 'axios';
import type { Path, UseFormReturn } from 'react-hook-form';

export function handleFormErrors<T extends Record<string, unknown>>(
  form: UseFormReturn<T>,
  errors: Partial<Record<keyof T, string>>,
) {
  for (const key in errors) {
    const path = key as unknown as Path<T>;
    const message = errors[key];

    form.clearErrors(path);

    if (message) {
      form.setError(path, {
        type: 'manual',
        message,
      });
    }
  }
}

export function handleAxiosFormError<T extends Record<string, unknown>>(
  error: unknown,
  form: UseFormReturn<T>,
) {
  if (error instanceof AxiosError) {
    const axiosError = error;

    const data = axiosError.response?.data;

    if (Array.isArray(data)) {
      const validationErrors: Record<string, string> = {};
      for (const err of data) {
        if (typeof err === 'object' && 'field' in err && 'message' in err) {
          validationErrors[err.field as string] = err.message as string;
        }
      }
      handleFormErrors(
        form,
        validationErrors as Partial<Record<keyof T, string>>,
      );
    } else if (typeof data === 'object' && data !== null) {
      handleFormErrors(form, data as Partial<Record<keyof T, string>>);
    }
  }
}
