import DocumentEditor from '../components/DocumentEditor'

export default function Editor({ document, user, onSave, registerFlush }) {
  return (
    <DocumentEditor
      key={document.id}
      document={document}
      user={user}
      onSave={onSave}
      registerFlush={registerFlush}
    />
  )
}
