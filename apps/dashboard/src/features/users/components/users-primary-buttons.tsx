import { IconUserPlus } from '@tabler/icons-react'
import { useUsers } from '../context/users-context'

export function UsersPrimaryButtons() {
  const { setOpen } = useUsers()
  return (
    <button
      className="flex items-center no-wrap gap-2 bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-lg transition-all shadow-lg"
      onClick={() => setOpen('add')}
    >
      <IconUserPlus size={18} />
      <span className="whitespace-nowrap">Utilisateur</span>
    </button>
  )
}
