import { useCallback, useEffect, useRef, useState } from 'react'
import { Session, cloud, profiles, read, write } from './session'
import { liveCatalog } from '../services/tmdb'
import { applyChange, readLibrary } from '../utils/library'

function guest() {
  const account = read('account')
  return {
    uid: 'local',
    displayName: typeof account?.displayName === 'string' ? account.displayName : 'Explorer',
    photoURL: account?.photoURL
  }
}

export function AuthContextProvider({ children }) {
  const [user, setUser] = useState(() => !cloud && read('session') ? guest() : null)
  const [loading, setLoading] = useState(cloud)
  const [failed, setFailed] = useState(false)
  const [api, setApi] = useState(null)

  useEffect(() => {
    if (import.meta.env.VITE_AUTH !== 'firebase') return
    let stop
    let active = true
    const fail = () => { if (active) setFailed(true) }
    import('../firebase').then(module => {
      if (!active) return
      setApi(module)
      stop = module.observe(current => {
        setUser(current)
        setLoading(false)
      }, fail)
    }).catch(fail)
    return () => { active = false; stop?.() }
  }, [])

  if (failed) return <p role="alert">Check Firebase configuration or choose demo mode and restart.</p>
  if (loading) return <p role="status">Checking session…</p>

  function enter() {
    write('session', true)
    setUser(guest())
  }
  async function exit() {
    if (api) await api.logOut()
    else write('session', false)
    write('profile:' + user.uid, null)
    setUser(null)
  }
  async function rename(displayName, photoURL) {
    if (api) setUser(await api.rename(displayName, photoURL))
    else {
      if (!write('account', { displayName, photoURL })) throw new Error('Storage blocked')
      setUser(guest())
    }
  }
  const auth = { user, api, enter, exit, rename }
  return <Profile key={user?.uid || 'signed-out'} auth={auth}>{children}</Profile>
}

// Remount on identity and profile changes so stale data cannot flash between users.
function Profile({ auth, children }) {
  const uid = auth.user?.uid
  const key = 'profile:' + uid
  const [profile, setProfile] = useState(() => {
    const selected = uid && read(key)
    return profiles.includes(selected) ? selected : null
  })
  function choose(id) {
    write(key, id)
    setProfile(id)
  }
  return <Library key={profile} auth={{ ...auth, profile, choose }}>{children}</Library>
}

function Library({ auth, children }) {
  const { api, user, profile } = auth
  const uid = user?.uid
  const key = [uid, profile, liveCatalog ? 'live' : 'demo'].join(':')
  const [data, setData] = useState(() => readLibrary(!api && read(key)))
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const timer = useRef()
  const pending = useRef(false)
  const notify = useCallback(text => {
    clearTimeout(timer.current)
    setMessage(text)
    timer.current = setTimeout(() => setMessage(''), 3500)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (api && uid && profile) {
      return api.subscribe({ uid, profile, live: liveCatalog }, setData, () => setFailed(true))
    }
  }, [api, uid, profile])

  async function change(item, action) {
    if (pending.current || !uid || !profile) return
    pending.current = true
    setBusy(true)
    try {
      if (api) await api.change({ uid, profile, live: liveCatalog }, item, action)
      else {
        const next = applyChange(data, item, action)
        setData(next)
        if (!write(key, next)) return notify('Storage unavailable. Changes last until reload.')
      }
      if (action !== 'watch') notify('Library updated')
    } catch (error) {
      notify(error.message === 'List full' ? 'Remove a title first. Limit 200.' : 'Could not save. Please retry.')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  return <Session.Provider value={{ ...auth, ...data, change, busy, notify }}>
    {failed && <p role="alert">Library unavailable. Check permissions and reload.</p>}
    {children}
    <div role="status" className="toast">{message}</div>
  </Session.Provider>
}
