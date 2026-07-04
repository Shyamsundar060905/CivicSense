import type { AxiosError } from 'axios';

const offlineMessage =
  'Backend server is not responding. Please start the backend on port 5000 and try again.';

export const getApiErrorMessage = (
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
) => {
  const axiosError = error as AxiosError<{ message?: string }>;

  if (axiosError.response?.data?.message) {
    return axiosError.response.data.message;
  }

  if (
    axiosError.code === 'ERR_NETWORK' ||
    axiosError.message === 'Network Error' ||
    !axiosError.response
  ) {
    return offlineMessage;
  }

  return fallback;
};
