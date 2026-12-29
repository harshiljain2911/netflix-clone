import { useState } from 'react'
import { useSession, avatars } from '../context/session'

export default function Account() {
  const { user, rename, notify } = useSession()
  const [name, setName] = useState(user.displayName || '')
  const [avatar, setAvatar] = useState(avatars.includes(user.photoURL) ? user.photoURL : avatars[0])
  const [busy, setBusy] = useState(false)
  async function save(event) {
    event.preventDefault()
    setBusy(true)
    try { await rename(name.trim(), avatar); notify('Account updated') }
    catch { notify('Could not update account. Please retry.') }
    finally { setBusy(false) }
  }
  return <form className="panel stack" onSubmit={save}>
    <h1>Account</h1>
    <label>Main profile name
      <input value={name} onChange={e => setName(e.target.value)} required maxLength={32} />
    </label>
    <fieldset>
      <legend>Avatar</legend>
      <div className="actions">{avatars.map((icon, i) =>
        <button type="button" aria-label={'Avatar ' + (i + 1)} aria-pressed={avatar === icon}
          key={icon} onClick={() => setAvatar(icon)}>{icon}</button>
      )}</div>
    </fieldset>
    <button className="primary" disabled={busy || !name.trim()}>Save changes</button>
  </form>
}
