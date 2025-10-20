/**
 * api-utils contains all the generic fetchAPI function that is used to make requests to the API.
 * All the frontend API requests should be made through this file since it provides
 * a unified approach for handling errors and responses.
 *
 * @param endpoint - The API endpoint to make the request to.
 * @param options - The fetch options to pass to the fetch API.
 */

import { RequestMethods } from '../types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
console.log(`Using API_BASE_URL: ${API_BASE_URL}`);

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface FetchOptions extends RequestInit {}

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: Error) => void;
}> = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else if (token) {
      resolve(token);
    }
  });

  failedQueue = [];
};

const refreshAccessToken = async (): Promise<string> => {
  const refreshToken = localStorage.getItem('AWE_refreshToken');
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      throw new Error('Failed to refresh token');
    }

    const data = await response.json();
    localStorage.setItem('AWE_accessToken', data.accessToken);
    return data.accessToken;
  } catch (error) {
    //refresh failed, clear tokens and redirect
    localStorage.removeItem('AWE_accessToken');
    localStorage.removeItem('AWE_refreshToken');
    throw error;
  }
};

export async function fetchAPI<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('AWE_accessToken');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      if (response.status === 401 && typeof window !== 'undefined') {
        //attempt token refresh
        if (isRefreshing) {
          //if already refreshing, queue this request
          return new Promise<T>((resolve, reject) => {
            failedQueue.push({
              resolve: (token: string) => {
                //retry with new token
                const newHeaders = new Headers(options.headers);
                newHeaders.set('Content-Type', 'application/json');
                newHeaders.set('Authorization', `Bearer ${token}`);

                fetch(`${API_BASE_URL}${endpoint}`, {
                  ...options,
                  headers: newHeaders,
                })
                  .then(async (res) => {
                    if (!res.ok) {
                      throw new Error(`API error: ${res.status}`);
                    }
                    const data = await res.json();
                    resolve(data);
                  })
                  .catch(reject);
              },
              reject,
            });
          });
        }

        isRefreshing = true;

        try {
          const newToken = await refreshAccessToken();
          isRefreshing = false;
          processQueue(null, newToken);

          //retry original request with new token
          const newHeaders = new Headers(options.headers);
          newHeaders.set('Content-Type', 'application/json');
          newHeaders.set('Authorization', `Bearer ${newToken}`);

          const retryResponse = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers: newHeaders,
          });

          if (!retryResponse.ok) {
            const retryErrorData = await retryResponse.json().catch(() => ({}));
            throw new Error(retryErrorData.message || `API error: ${retryResponse.status}`);
          }

          const retryData = await retryResponse.json();
          return retryData;
        } catch (refreshError) {
          isRefreshing = false;
          processQueue(refreshError as Error);

          //redirect to login after failed refresh
          window.location.href = '/auth/login';
          throw new Error('Authentication required');
        }
      }
      throw new Error(errorData.message || `API error: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`API Error for ${endpoint}:`, error);
    throw error; //re-throw to allow calling code to handle or display the error
  }
}

/**
 * api uses the fetchAPI function to make requests to the API
 * depending on the method we pass as the first argument.
 *
 * This version includes better error handling and allows calling code
 * to decide how to manage errors (continue with partial data, display errors, etc.)
 */
export const api = {
  get: <T>(endpoint: string) => fetchAPI<T>(endpoint),
  post: <T>(endpoint: string, data?: any) =>
    fetchAPI<T>(endpoint, {
      method: 'POST' as RequestMethods,
      body: data ? JSON.stringify(data) : undefined,
    }),
  put: <T>(endpoint: string, data?: any) =>
    fetchAPI<T>(endpoint, {
      method: 'PUT' as RequestMethods,
      body: data ? JSON.stringify(data) : undefined,
    }),
  patch: <T>(endpoint: string, data?: any) =>
    fetchAPI<T>(endpoint, {
      method: 'PATCH' as RequestMethods,
      body: data ? JSON.stringify(data) : undefined,
    }),
  delete: <T>(endpoint: string) =>
    fetchAPI<T>(endpoint, {
      method: 'DELETE' as RequestMethods,
    }),
};
