import MasterCrudPage from '@/components/admin/MasterCrudPage.jsx'
import { actions } from '@/store/clinicStore.js'

const config = {
  title: 'Master Pekerjaan',
  singular: 'Pekerjaan',
  list: (s) => s.jobs,
  columns: [{ key: 'name', header: 'Nama Pekerjaan' }],
  fields: [{ name: 'name', label: 'Nama Pekerjaan', required: true, placeholder: 'Contoh: Karyawan Swasta' }],
  create: actions.createJob,
  update: actions.updateJob,
  remove: actions.deleteJob,
  initialSort: { key: 'name', dir: 'asc' },
  modalSize: 'sm',
}

export default function JobPage() {
  return <MasterCrudPage config={config} />
}
