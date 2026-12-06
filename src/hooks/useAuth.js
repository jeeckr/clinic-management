import { useClinicState, currentUser } from '@/store/clinicStore.js'

/** The logged-in account as { id, name, email, nip, role, ... } or null (re-renders on login/logout). */
export default function useAuth() {
  return currentUser(useClinicState())
}
