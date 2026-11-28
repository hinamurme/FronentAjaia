import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { apiRequest, clearToken, setToken } from '../../services/api'

export const restoreSession = createAsyncThunk('auth/restoreSession', async () => {
  try {
    const result = await apiRequest('/auth/me')
    return result.user
  } catch (error) {
    clearToken()
    throw error
  }
})

export const signIn = createAsyncThunk('auth/signIn', async (credentials) => {
  const result = await apiRequest('api/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
  setToken(result.token)
  return result.user
})

export const signUp = createAsyncThunk('auth/signUp', async (credentials) => {
  const result = await apiRequest('api/auth/register', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
  setToken(result.token)
  return result.user
})

export const signOut = createAsyncThunk('auth/signOut', async () => {
  clearToken()
})

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, checking: true, loading: false, error: '' },
  reducers: {
    clearAuthError(state) {
      state.error = ''
    },
    sessionEnded(state) {
      state.user = null
      state.checking = false
    },
  },
  extraReducers(builder) {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload
        state.checking = false
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null
        state.checking = false
      })
      .addCase(signOut.fulfilled, (state) => {
        state.user = null
        state.checking = false
        state.error = ''
      })
      .addMatcher((action) => [signIn.pending.type, signUp.pending.type].includes(action.type), (state) => {
        state.loading = true
        state.error = ''
      })
      .addMatcher((action) => [signIn.fulfilled.type, signUp.fulfilled.type].includes(action.type), (state, action) => {
        state.user = action.payload
        state.loading = false
      })
      .addMatcher((action) => [signIn.rejected.type, signUp.rejected.type].includes(action.type), (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Could not sign in. Please try again.'
      })
  },
})

export const { clearAuthError, sessionEnded } = authSlice.actions
export default authSlice.reducer
