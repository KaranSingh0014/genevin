import { useState, type FormEvent } from "react"
import { ROLES } from "../config/vocab.ts"
import { errorMessage } from "../data/errors.ts"
import { useActor, useStore } from "../data/store-context.tsx"
import { usePageTitle } from "../hooks/usePageTitle.ts"
import { RequireSession } from "../components/RequireSession.tsx"
import { StatusMessage } from "../components/StateMessage.tsx"
import { Button } from "../components/ui/button.tsx"
import { Input, Label, Textarea } from "../components/ui/controls.tsx"

function ProfileForm() {
  const actor = useActor()
  const { store } = useStore()
  usePageTitle("Profile")
  const [displayName, setDisplayName] = useState(actor?.displayName ?? "")
  const [headline, setHeadline] = useState(actor?.headline ?? "")
  const [city, setCity] = useState(actor?.city ?? "")
  const [bio, setBio] = useState(actor?.bio ?? "")
  const [roles, setRoles] = useState<string[]>(actor?.roles ?? [])
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  if (!actor) return null

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setNotice(null)
    setPending(true)
    try {
      await store.updateProfile({ displayName, headline, city, bio, roles })
      setNotice("Profile saved. Your email stays private.")
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-4">
      <h1 className="text-4xl">Profile</h1>
      <p className="text-muted-foreground">Roles describe what you are interested in. They do not grant extra access.</p>
      {notice ? <StatusMessage>{notice}</StatusMessage> : null}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className="space-y-1">
        <Label htmlFor="display-name">Name</Label>
        <Input id="display-name" required maxLength={80} autoComplete="name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="headline">Headline</Label>
        <Input id="headline" maxLength={140} value={headline} onChange={(event) => setHeadline(event.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="profile-city">City</Label>
        <Input id="profile-city" maxLength={80} value={city} onChange={(event) => setCity(event.target.value)} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="bio">Bio</Label>
        <Textarea id="bio" maxLength={1000} value={bio} onChange={(event) => setBio(event.target.value)} />
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Roles</legend>
        {ROLES.map((role) => (
          <label key={role.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={roles.includes(role.id)}
              onChange={(event) => {
                setRoles((current) => (event.target.checked ? [...current, role.id] : current.filter((item) => item !== role.id)))
              }}
            />
            {role.label}
          </label>
        ))}
      </fieldset>
      <p className="text-sm">
        <span className="font-medium">Private email. </span>
        <span>{actor.email}</span>
        <span className="block text-muted-foreground">Not shown on your public profile.</span>
      </p>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  )
}

export function ProfilePage() {
  const actor = useActor()
  return (
    <RequireSession>
      {actor ? <ProfileForm key={actor.id} /> : null}
    </RequireSession>
  )
}
