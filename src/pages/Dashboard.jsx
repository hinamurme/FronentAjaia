import { useCallback, useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { FilePlus2, X } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import ShareDialog from '../components/ShareDialog'
import Loader from '../components/Loader'
import Editor from './Editor'
import { signOut } from '../features/auth/authSlice'
import {
  clearDocumentError,
  createDocument,
  deleteDocument,
  loadDocument,
  loadDocuments,
  revokeShare,
  saveDocument,
  shareDocument,
} from '../features/documents/documentSlice'
import { importDocumentFile } from '../services/importDocument'

export default function Dashboard() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const user = useSelector((state) => state.auth.user)
  const docs = useSelector((state) => state.documents)
  const [showShare, setShowShare] = useState(false)
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [opening, setOpening] = useState(false)
  const flushRef = useRef(null)
  const requestedDocument = useRef(searchParams.get('doc'))
  const registerFlush = useCallback((flush) => {
    flushRef.current = flush
  }, [])

  useEffect(() => {
    dispatch(loadDocuments())
  }, [dispatch])

  const openDocument = useCallback(async (id) => {
    setOpening(true)
    try {
      await dispatch(loadDocument(id)).unwrap()
    } finally {
      setOpening(false)
    }
  }, [dispatch])

  useEffect(() => {
    const id = requestedDocument.current
    if (!id || !docs.loaded) return
    requestedDocument.current = null
    if (!docs.items.some((document) => document.id === id)) {
      setNotice('That document is not available to your account.')
      return
    }
    openDocument(id).catch((error) => setNotice(error.message))
  }, [dispatch, docs.items, docs.loaded, openDocument])

  function updateDocumentUrl(id) {
    const nextParams = new URLSearchParams(searchParams)
    if (id) nextParams.set('doc', id)
    else nextParams.delete('doc')
    setSearchParams(nextParams, { replace: true })
  }

  async function leaveCurrentDocument() {
    if (!flushRef.current) return true
    const saved = await flushRef.current()
    if (saved) return true
    return window.confirm('Your latest changes could not be saved. Leave and discard those unsaved changes?')
  }

  async function selectDocument(id) {
    if (id === docs.active?.id || !(await leaveCurrentDocument())) return
    setNotice('')
    try {
      await openDocument(id)
      updateDocumentUrl(id)
    } catch (error) {
      setNotice(error.message)
    }
  }

  async function makeDocument() {
    if (!(await leaveCurrentDocument())) return
    setNotice('')
    try {
      const result = await dispatch(createDocument({
        title: 'Untitled document',
        content: { type: 'doc', content: [{ type: 'paragraph' }] },
      })).unwrap()
      updateDocumentUrl(result.document.id)
    } catch (error) {
      setNotice(error.message)
    }
  }

  async function importFile(file) {
    try {
      const imported = await importDocumentFile(file)
      if (!(await leaveCurrentDocument())) return
      const result = await dispatch(createDocument(imported)).unwrap()
      updateDocumentUrl(result.document.id)
      setNotice('')
    } catch (error) {
      setNotice(error.message)
    }
  }

  async function removeDocument(document) {
    if (!window.confirm(`Delete “${document.title}”? This cannot be undone.`)) return
    const activeId = docs.active?.id
    if (document.id === activeId && !(await leaveCurrentDocument())) return
    try {
      await dispatch(deleteDocument(document.id)).unwrap()
      setNotice('')
      if (document.id === activeId) {
        const next = docs.items.find((item) => item.id !== document.id)
        if (next) {
          await openDocument(next.id)
          updateDocumentUrl(next.id)
        } else {
          updateDocumentUrl(null)
        }
      }
    } catch (error) {
      setNotice(error.message)
    }
  }

  async function handleSignOut() {
    if (!(await leaveCurrentDocument())) return
    dispatch(signOut())
    navigate('/login', { replace: true })
  }

  async function updateDocument(id, updates) {
    const result = await dispatch(saveDocument({ id, updates })).unwrap()
    return result.document
  }

  async function updateShare(email) {
    await dispatch(shareDocument({ id: docs.active.id, email })).unwrap()
  }

  async function removeShare(userId) {
    await dispatch(revokeShare({ id: docs.active.id, userId })).unwrap()
  }

  const visibleDocuments = docs.items.filter((document) =>
    document.title.toLocaleLowerCase().includes(search.toLocaleLowerCase()),
  )

  return (
    <div className="app-shell">
      <Navbar
        user={user}
        activeDocument={docs.active}
        search={search}
        onSearch={setSearch}
        onShare={() => setShowShare(true)}
        onSignOut={() => void handleSignOut()}
      />
      <div className="workspace">
        <Sidebar
          documents={visibleDocuments}
          activeId={docs.active?.id}
          user={user}
          loading={docs.loading}
          onCreate={() => void makeDocument()}
          onSelect={(id) => void selectDocument(id)}
          onDelete={(document) => void removeDocument(document)}
          onImport={importFile}
        />
        <main className="editor-main">
          {(notice || docs.error) && (
            <div className="notice" role="alert">
              <span>{notice || docs.error}</span>
              <button
                aria-label="Dismiss message"
                onClick={() => {
                  setNotice('')
                  dispatch(clearDocumentError())
                  dispatch(loadDocuments())
                }}
              >
                <X size={16} />
              </button>
            </div>
          )}
          {docs.loading && !docs.active ? (
            <Loader label="Loading your documents..." />
          ) : opening ? (
            <Loader label="Opening document..." />
          ) : docs.active ? (
            <Editor
              document={docs.active}
              user={user}
              onSave={updateDocument}
              registerFlush={registerFlush}
            />
          ) : (
            <div className="empty-state">
              <div className="empty-icon"><FilePlus2 size={24} /></div>
              <h1>{docs.items.length ? 'Choose a document' : 'Your next great idea starts here'}</h1>
              <p>{docs.items.length ? 'Select a document from the sidebar to continue editing.' : 'Create a document or import an existing file to get started.'}</p>
              {!docs.items.length && <button className="primary-button" onClick={() => void makeDocument()}>Create your first document</button>}
            </div>
          )}
        </main>
      </div>
      {showShare && docs.active && (
        <ShareDialog
          document={docs.active}
          onClose={() => setShowShare(false)}
          onShare={updateShare}
          onRevoke={removeShare}
        />
      )}
    </div>
  )
}
