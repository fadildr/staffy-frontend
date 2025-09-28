import React from 'react'
import { render, screen, act, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { AuthProvider, useAuth, User } from '../AuthContext'

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
})

// Test component to access AuthContext
const TestComponent = () => {
  const { isAuthenticated, token, user, login, logout, setUser } = useAuth()
  
  return (
    <div>
      <div data-testid="is-authenticated">{isAuthenticated.toString()}</div>
      <div data-testid="token">{token || 'null'}</div>
      <div data-testid="user">{user ? JSON.stringify(user) : 'null'}</div>
      <button 
        data-testid="login-btn" 
        onClick={() => login('test-token', { id: 1, username: 'testuser', email: 'test@example.com' })}
      >
        Login
      </button>
      <button data-testid="logout-btn" onClick={logout}>
        Logout
      </button>
      <button 
        data-testid="set-user-btn" 
        onClick={() => setUser({ id: 2, username: 'newuser', email: 'new@example.com' })}
      >
        Set User
      </button>
    </div>
  )
}

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockLocalStorage.getItem.mockReturnValue(null)
  })

  describe('AuthProvider', () => {
    it('should provide initial state with no authentication', () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      expect(screen.getByTestId('is-authenticated')).toHaveTextContent('false')
      expect(screen.getByTestId('token')).toHaveTextContent('null')
      expect(screen.getByTestId('user')).toHaveTextContent('null')
    })

    it('should load token and user from localStorage on mount', async () => {
      const mockToken = 'stored-token'
      const mockUser = { id: 1, username: 'storeduser', email: 'stored@example.com' }
      
      mockLocalStorage.getItem.mockImplementation((key) => {
        if (key === 'auth_token') return mockToken
        if (key === 'auth_user') return JSON.stringify(mockUser)
        return null
      })

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      await waitFor(() => {
        expect(screen.getByTestId('is-authenticated')).toHaveTextContent('true')
        expect(screen.getByTestId('token')).toHaveTextContent(mockToken)
        expect(screen.getByTestId('user')).toHaveTextContent(JSON.stringify(mockUser))
      })

      expect(mockLocalStorage.getItem).toHaveBeenCalledWith('auth_token')
      expect(mockLocalStorage.getItem).toHaveBeenCalledWith('auth_user')
    })

    it('should handle localStorage errors gracefully on mount', async () => {
      mockLocalStorage.getItem.mockImplementation(() => {
        throw new Error('localStorage error')
      })

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      await waitFor(() => {
        expect(screen.getByTestId('is-authenticated')).toHaveTextContent('false')
        expect(screen.getByTestId('token')).toHaveTextContent('null')
        expect(screen.getByTestId('user')).toHaveTextContent('null')
      })
    })

    it('should handle invalid JSON in localStorage gracefully', async () => {
      mockLocalStorage.getItem.mockImplementation((key) => {
        if (key === 'auth_token') return 'valid-token'
        if (key === 'auth_user') return 'invalid-json'
        return null
      })

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      await waitFor(() => {
        expect(screen.getByTestId('is-authenticated')).toHaveTextContent('true')
        expect(screen.getByTestId('token')).toHaveTextContent('valid-token')
        expect(screen.getByTestId('user')).toHaveTextContent('null')
      })
    })
  })

  describe('login function', () => {
    it('should update state and localStorage when login is called', async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      const loginBtn = screen.getByTestId('login-btn')
      
      act(() => {
        loginBtn.click()
      })

      await waitFor(() => {
        expect(screen.getByTestId('is-authenticated')).toHaveTextContent('true')
        expect(screen.getByTestId('token')).toHaveTextContent('test-token')
        expect(screen.getByTestId('user')).toHaveTextContent(
          JSON.stringify({ id: 1, username: 'testuser', email: 'test@example.com' })
        )
      })

      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('auth_token', 'test-token')
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'auth_user', 
        JSON.stringify({ id: 1, username: 'testuser', email: 'test@example.com' })
      )
    })

    it('should handle localStorage errors gracefully during login', async () => {
      mockLocalStorage.setItem.mockImplementation(() => {
        throw new Error('localStorage error')
      })

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      const loginBtn = screen.getByTestId('login-btn')
      
      act(() => {
        loginBtn.click()
      })

      // State should still be updated even if localStorage fails
      await waitFor(() => {
        expect(screen.getByTestId('is-authenticated')).toHaveTextContent('true')
        expect(screen.getByTestId('token')).toHaveTextContent('test-token')
      })
    })
  })

  describe('logout function', () => {
    it('should clear state and localStorage when logout is called', async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      // First login
      const loginBtn = screen.getByTestId('login-btn')
      act(() => {
        loginBtn.click()
      })

      await waitFor(() => {
        expect(screen.getByTestId('is-authenticated')).toHaveTextContent('true')
      })

      // Then logout
      const logoutBtn = screen.getByTestId('logout-btn')
      act(() => {
        logoutBtn.click()
      })

      await waitFor(() => {
        expect(screen.getByTestId('is-authenticated')).toHaveTextContent('false')
        expect(screen.getByTestId('token')).toHaveTextContent('null')
        expect(screen.getByTestId('user')).toHaveTextContent('null')
      })

      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('auth_token')
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('auth_user')
    })

    it('should handle localStorage errors gracefully during logout', async () => {
      mockLocalStorage.removeItem.mockImplementation(() => {
        throw new Error('localStorage error')
      })

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      // First login
      const loginBtn = screen.getByTestId('login-btn')
      act(() => {
        loginBtn.click()
      })

      await waitFor(() => {
        expect(screen.getByTestId('is-authenticated')).toHaveTextContent('true')
      })

      // Then logout
      const logoutBtn = screen.getByTestId('logout-btn')
      act(() => {
        logoutBtn.click()
      })

      // State should still be cleared even if localStorage fails
      await waitFor(() => {
        expect(screen.getByTestId('is-authenticated')).toHaveTextContent('false')
        expect(screen.getByTestId('token')).toHaveTextContent('null')
        expect(screen.getByTestId('user')).toHaveTextContent('null')
      })
    })
  })

  describe('setUser function', () => {
    it('should update user state when setUser is called', async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      const setUserBtn = screen.getByTestId('set-user-btn')
      
      act(() => {
        setUserBtn.click()
      })

      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent(
          JSON.stringify({ id: 2, username: 'newuser', email: 'new@example.com' })
        )
      })
    })

    it('should allow setting user to null', async () => {
      const TestSetUserNull = () => {
        const { user, setUser } = useAuth()
        
        return (
          <div>
            <div data-testid="user">{user ? JSON.stringify(user) : 'null'}</div>
            <button 
              data-testid="set-user-btn" 
              onClick={() => setUser({ id: 2, username: 'newuser', email: 'new@example.com' })}
            >
              Set User
            </button>
            <button 
              data-testid="set-null-btn" 
              onClick={() => setUser(null)}
            >
              Set Null
            </button>
          </div>
        )
      }

      render(
        <AuthProvider>
          <TestSetUserNull />
        </AuthProvider>
      )

      // First set a user
      const setUserBtn = screen.getByTestId('set-user-btn')
      act(() => {
        setUserBtn.click()
      })

      await waitFor(() => {
        expect(screen.getByTestId('user')).not.toHaveTextContent('null')
      })

      // Then set to null
      const setNullBtn = screen.getByTestId('set-null-btn')
      act(() => {
        setNullBtn.click()
      })

      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent('null')
      })
    })
  })

  describe('useAuth hook', () => {
    it('should throw error when used outside AuthProvider', () => {
      const TestComponentWithoutProvider = () => {
        useAuth()
        return <div>Test</div>
      }

      // Suppress console.error for this test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

      expect(() => {
        render(<TestComponentWithoutProvider />)
      }).toThrow('useAuth must be used within AuthProvider')

      consoleSpy.mockRestore()
    })

    it('should provide all required context values', () => {
      let contextValue: any

      const TestContextValue = () => {
        contextValue = useAuth()
        return <div>Test</div>
      }

      render(
        <AuthProvider>
          <TestContextValue />
        </AuthProvider>
      )

      expect(contextValue).toHaveProperty('isAuthenticated')
      expect(contextValue).toHaveProperty('token')
      expect(contextValue).toHaveProperty('user')
      expect(contextValue).toHaveProperty('login')
      expect(contextValue).toHaveProperty('logout')
      expect(contextValue).toHaveProperty('setUser')
      expect(typeof contextValue.login).toBe('function')
      expect(typeof contextValue.logout).toBe('function')
      expect(typeof contextValue.setUser).toBe('function')
    })
  })

  describe('isAuthenticated computed value', () => {
    it('should be true when token exists', async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      const loginBtn = screen.getByTestId('login-btn')
      act(() => {
        loginBtn.click()
      })

      await waitFor(() => {
        expect(screen.getByTestId('is-authenticated')).toHaveTextContent('true')
      })
    })

    it('should be false when token is null', async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      )

      expect(screen.getByTestId('is-authenticated')).toHaveTextContent('false')
    })

    it('should be false when token is empty string', async () => {
      const TestEmptyToken = () => {
        const { isAuthenticated, login } = useAuth()
        
        return (
          <div>
            <div data-testid="is-authenticated">{isAuthenticated.toString()}</div>
            <button 
              data-testid="login-empty-btn" 
              onClick={() => login('', { id: 1, username: 'test' })}
            >
              Login Empty
            </button>
          </div>
        )
      }

      render(
        <AuthProvider>
          <TestEmptyToken />
        </AuthProvider>
      )

      const loginBtn = screen.getByTestId('login-empty-btn')
      act(() => {
        loginBtn.click()
      })

      await waitFor(() => {
        expect(screen.getByTestId('is-authenticated')).toHaveTextContent('false')
      })
    })
  })

  describe('User type flexibility', () => {
    it('should handle user objects with additional properties', async () => {
      const TestCustomUser = () => {
        const { user, login } = useAuth()
        
        const customUser: User = {
          id: 1,
          username: 'testuser',
          email: 'test@example.com',
          role: 'admin',
          permissions: ['read', 'write'],
          profile: {
            firstName: 'Test',
            lastName: 'User'
          }
        }

        return (
          <div>
            <div data-testid="user">{user ? JSON.stringify(user) : 'null'}</div>
            <button 
              data-testid="login-custom-btn" 
              onClick={() => login('test-token', customUser)}
            >
              Login Custom
            </button>
          </div>
        )
      }

      render(
        <AuthProvider>
          <TestCustomUser />
        </AuthProvider>
      )

      const customUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'admin',
        permissions: ['read', 'write'],
        profile: {
          firstName: 'Test',
          lastName: 'User'
        }
      }

      const loginBtn = screen.getByTestId('login-custom-btn')
      act(() => {
        loginBtn.click()
      })

      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent(JSON.stringify(customUser))
      })
    })

    it('should handle user objects with minimal properties', async () => {
      const TestMinimalUser = () => {
        const { user, login } = useAuth()
        
        const minimalUser: User = { id: 'user123' }

        return (
          <div>
            <div data-testid="user">{user ? JSON.stringify(user) : 'null'}</div>
            <button 
              data-testid="login-minimal-btn" 
              onClick={() => login('test-token', minimalUser)}
            >
              Login Minimal
            </button>
          </div>
        )
      }

      render(
        <AuthProvider>
          <TestMinimalUser />
        </AuthProvider>
      )

      const minimalUser = { id: 'user123' }

      const loginBtn = screen.getByTestId('login-minimal-btn')
      act(() => {
        loginBtn.click()
      })

      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent(JSON.stringify(minimalUser))
      })
    })
  })
})