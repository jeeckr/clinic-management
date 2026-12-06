import MasterCrudPage from '@/components/admin/MasterCrudPage.jsx'
import { actions } from '@/store/clinicStore.js'

const config = {
  title: 'Master Agama',
  singular: 'Agama',
  list: (s) => s.religions,
  columns: [{ key: 'name', header: 'Nama Agama' }],
  fields: [{ name: 'name', label: 'Nama Agama', required: true, placeholder: 'Contoh: Islam' }],
  create: actions.createReligion,
  update: actions.updateReligion,
  remove: actions.deleteReligion,
  initialSort: { key: 'name', dir: 'asc' },
  modalSize: 'sm',
}

export default function ReligionPage() {
  return <MasterCrudPage config={config} />
}
