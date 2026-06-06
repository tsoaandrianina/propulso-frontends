import { AxiosError } from 'axios';
import { toast } from 'sonner';

export function handleServerError(error: unknown) {
  let showMsg = true;
  console.error(error);

  let errMsg = 'Something went wrong!';

  if (
    error &&
    typeof error === 'object' &&
    'status' in error &&
    Number(error.status) === 204
  ) {
    errMsg = 'Content not found.';
  }

  if (error instanceof AxiosError) {
    showMsg = !!error.response?.data.error;
    errMsg = error.response?.data.error;
  }

  if (showMsg) {
    toast.error(errMsg);
  }
}
