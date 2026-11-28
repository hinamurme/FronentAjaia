import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import documentsReducer from '../features/documents/documentSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    documents: documentsReducer,
  },
})
