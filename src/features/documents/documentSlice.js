import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { restoreSession, sessionEnded, signOut } from '../auth/authSlice'
import { documentService } from '../../services/documentService'

export const loadDocuments = createAsyncThunk('documents/load', () => documentService.list())
export const loadDocument = createAsyncThunk('documents/loadOne', (id) => documentService.get(id))
export const createDocument = createAsyncThunk('documents/create', (document) => documentService.create(document))
export const saveDocument = createAsyncThunk('documents/save', ({ id, updates }) => documentService.update(id, updates))
export const deleteDocument = createAsyncThunk('documents/delete', (id) => documentService.remove(id).then(() => id))
export const shareDocument = createAsyncThunk('documents/share', ({ id, email }) => documentService.share(id, email))
export const revokeShare = createAsyncThunk('documents/revokeShare', ({ id, userId }) => documentService.revoke(id, userId))

const initialState = { items: [], active: null, loading: false, loaded: false, error: '' }

function replaceDocument(state, document) {
  state.items = state.items.map((item) => item.id === document.id ? { ...item, ...document } : item)
  if (state.active?.id === document.id) state.active = document
}

const documentSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    clearDocumentError(state) {
      state.error = ''
    },
    clearActiveDocument(state) {
      state.active = null
    },
  },
  extraReducers(builder) {
    builder
      .addCase(sessionEnded, () => initialState)
      .addCase(signOut.fulfilled, () => initialState)
      .addCase(restoreSession.rejected, () => initialState)
      .addCase(loadDocuments.pending, (state) => {
        state.loading = true
        state.error = ''
      })
      .addCase(loadDocuments.fulfilled, (state, action) => {
        state.items = action.payload.documents
        state.loading = false
        state.loaded = true
      })
      .addCase(loadDocuments.rejected, (state, action) => {
        state.error = action.error.message || 'Could not load documents.'
        state.loading = false
      })
      .addCase(loadDocument.fulfilled, (state, action) => {
        state.active = action.payload.document
      })
      .addCase(loadDocument.rejected, (state, action) => {
        state.error = action.error.message || 'Could not open this document.'
      })
      .addCase(createDocument.fulfilled, (state, action) => {
        const document = action.payload.document
        state.items.unshift(document)
        state.active = document
      })
      .addCase(saveDocument.fulfilled, (state, action) => replaceDocument(state, action.payload.document))
      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload)
        if (state.active?.id === action.payload) state.active = null
      })
      .addCase(shareDocument.fulfilled, (state, action) => replaceDocument(state, action.payload.document))
      .addCase(revokeShare.fulfilled, (state, action) => replaceDocument(state, action.payload.document))
      .addMatcher((action) => action.type.startsWith('documents/') && action.type.endsWith('/rejected') && action.type !== loadDocuments.rejected.type && action.type !== loadDocument.rejected.type, (state, action) => {
        state.error = action.error.message || 'The document request failed.'
      })
  },
})

export const { clearDocumentError, clearActiveDocument } = documentSlice.actions
export default documentSlice.reducer
