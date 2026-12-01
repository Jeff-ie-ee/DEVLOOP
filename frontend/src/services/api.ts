
const API_BASE_URL = 'http://127.0.0.1:8000'

// ---------- TYPES ----------

export interface ApiHealth {
  status: string
  service: string
}

export interface DatabaseHealth {
  status: string
  database: string
}

export interface UserProfile {
  id: number
  username: string
  email: string
  is_active: boolean
  created_at: string
}

export interface RegisterRequest {
  username: string
  email: string
  password: string
}

export interface LoginRequest {
  identifier: string
  password: string
}

export interface TokenResponse {
  access_token: string
  token_type: 'bearer'
  expires_in: number
}

export interface LogoutResponse {
  message: string
}

// ---------- API ERROR HANDLING ----------

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function extractErrorMessage(
  data: unknown,
  fallback: string
): string {
  if (
    typeof data === 'object' &&
    data !== null &&
    'detail' in data
  ) {
    const detail = data.detail

    if (typeof detail === 'string') {
      return detail
    }

    if (Array.isArray(detail)) {
      return detail
        .map((item: unknown) => {
          if (
            typeof item === 'object' &&
            item !== null &&
            'msg' in item &&
            typeof item.msg === 'string'
          ) {
            return item.msg
          }

          return 'Invalid input'
        })
        .join('; ')
    }
  }

  return fallback
}

// ---------- COMMON REQUEST FUNCTION ----------

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  credentials: RequestCredentials = 'same-origin'
): Promise<T> {
  const headers = new Headers(options.headers)

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      credentials,
    })
  } catch {
    throw new ApiError(
      'Unable to connect to DEVLOOP server. Check whether the backend is running.',
      0
    )
  }

  const data: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(
      extractErrorMessage(
        data,
        response.statusText || 'Request failed.'
      ),
      response.status
    )
  }

  return data as T
}

// ---------- HEALTH CHECK APIs ----------

export function getApiHealth(): Promise<ApiHealth> {
  return apiRequest<ApiHealth>('/health')
}

export function getDatabaseHealth(): Promise<DatabaseHealth> {
  return apiRequest<DatabaseHealth>('/health/database')
}

// ---------- AUTHENTICATION APIs ----------

export function registerUser(
  details: RegisterRequest
): Promise<UserProfile> {
  return apiRequest<UserProfile>(
    '/auth/register',
    {
      method: 'POST',
      body: JSON.stringify(details),
    },
    'include'
  )
}

export function loginUser(
  credentials: LoginRequest
): Promise<TokenResponse> {
  return apiRequest<TokenResponse>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify(credentials),
    },
    'include'
  )
}

export function refreshAccessToken(): Promise<TokenResponse> {
  return apiRequest<TokenResponse>(
    '/auth/refresh',
    {
      method: 'POST',
    },
    'include'
  )
}

export function logoutUser(): Promise<LogoutResponse> {
  return apiRequest<LogoutResponse>(
    '/auth/logout',
    {
      method: 'POST',
    },
    'include'
  )
}

// ---------- AUTHENTICATED USER APIs ----------

export function getCurrentUser(
  accessToken: string
): Promise<UserProfile> {
  return apiRequest<UserProfile>('/auth/me', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })
}

// ---------- ADMINISTRATION APIs ----------

export function getAdminUsers(
  accessToken: string,
  page = 1,
  pageSize = 20
): Promise<UserProfile[]> {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  })

  return apiRequest<UserProfile[]>(
    `/admin/users?${params.toString()}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  )
}
