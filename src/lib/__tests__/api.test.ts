// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

// Mock axios
const mockInterceptorUse = jest.fn()
const mockAxiosInstance = {
  interceptors: {
    request: {
      use: mockInterceptorUse,
    },
  },
}

jest.mock('axios', () => ({
  create: jest.fn(() => mockAxiosInstance),
}))

describe('API Configuration', () => {
  let requestInterceptor: any

  beforeAll(() => {
    // Import the api module to trigger the interceptor setup
    require('../api')
    
    // Get the interceptor function that was registered
    const calls = mockInterceptorUse.mock.calls
    if (calls.length > 0) {
      requestInterceptor = calls[0][0]
    }
  })

  beforeEach(() => {
    jest.clearAllMocks()
    localStorageMock.getItem.mockClear()
  })

  describe('Request Interceptor Functionality', () => {
    it('should add Authorization header when token exists in localStorage', () => {
      localStorageMock.getItem.mockReturnValue('test-token')
      
      const config = { headers: {} }
      const result = requestInterceptor(config)

      expect(localStorageMock.getItem).toHaveBeenCalledWith('auth_token')
      expect(result.headers.Authorization).toBe('Bearer test-token')
    })

    it('should not add Authorization header when token does not exist', () => {
      localStorageMock.getItem.mockReturnValue(null)
      
      const config = { headers: {} }
      const result = requestInterceptor(config)

      expect(localStorageMock.getItem).toHaveBeenCalledWith('auth_token')
      expect(result.headers.Authorization).toBeUndefined()
    })

    it('should create headers object if it does not exist', () => {
      localStorageMock.getItem.mockReturnValue('test-token')
      
      const config = {}
      const result = requestInterceptor(config)

      expect(result.headers).toBeDefined()
      expect(result.headers.Authorization).toBe('Bearer test-token')
    })

    it('should handle empty string token', () => {
      localStorageMock.getItem.mockReturnValue('')
      
      const config = { headers: {} }
      const result = requestInterceptor(config)

      expect(result.headers.Authorization).toBeUndefined()
    })

    it('should preserve existing headers', () => {
      localStorageMock.getItem.mockReturnValue('test-token')
      
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Custom-Header': 'custom-value',
        },
      }
      const result = requestInterceptor(config)

      expect(result.headers['Content-Type']).toBe('application/json')
      expect(result.headers['Custom-Header']).toBe('custom-value')
      expect(result.headers.Authorization).toBe('Bearer test-token')
    })

    it('should handle different token formats', () => {
      const tokens = ['simple-token', 'jwt.token.here', 'complex-token-123']
      
      tokens.forEach(token => {
        localStorageMock.getItem.mockReturnValue(token)
        
        const config = { headers: {} }
        const result = requestInterceptor(config)
        
        expect(result.headers.Authorization).toBe(`Bearer ${token}`)
      })
    })

    it('should work when window is undefined (server-side)', () => {
      // Temporarily remove window
      const originalWindow = global.window
      delete (global as any).window

      // Clear localStorage mock to ensure no token is returned
      localStorageMock.getItem.mockReturnValue(null)

      const config = { headers: {} }
      const result = requestInterceptor(config)

      // Should not crash and should not add Authorization header
      expect(result).toBeDefined()
      expect(result.headers.Authorization).toBeUndefined()

      // Restore window
      global.window = originalWindow
    })

    it('should return the same config object reference', () => {
      localStorageMock.getItem.mockReturnValue('test-token')
      
      const config = { headers: {} }
      const result = requestInterceptor(config)

      expect(result).toBe(config)
    })

    it('should handle whitespace-only token as valid token', () => {
      localStorageMock.getItem.mockReturnValue('   ')
      
      const config = { headers: {} }
      const result = requestInterceptor(config)

      // The actual implementation treats any truthy string as valid
      expect(result.headers.Authorization).toBe('Bearer    ')
    })

    it('should handle null headers in config', () => {
      localStorageMock.getItem.mockReturnValue('test-token')
      
      const config = { headers: null }
      const result = requestInterceptor(config)

      expect(result.headers).toBeDefined()
      expect(result.headers.Authorization).toBe('Bearer test-token')
    })
  })

  describe('Module Integration', () => {
    it('should export the axios instance', () => {
      const api = require('../api').default
      expect(api).toBeDefined()
      expect(api).toBe(mockAxiosInstance)
    })

    it('should be an axios instance with interceptors', () => {
      expect(mockAxiosInstance.interceptors).toBeDefined()
      expect(mockAxiosInstance.interceptors.request).toBeDefined()
    })
  })

  describe('Token Storage Key', () => {
    it('should consistently use "auth_token" as localStorage key', () => {
      localStorageMock.getItem.mockReturnValue('test-token')
      
      const config = { headers: {} }
      requestInterceptor(config)

      expect(localStorageMock.getItem).toHaveBeenCalledWith('auth_token')
      expect(localStorageMock.getItem).toHaveBeenCalledTimes(1)
    })
  })
})