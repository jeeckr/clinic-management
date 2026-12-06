import MasterCrudPage from '@/components/admin/MasterCrudPage.jsx'
import { actions, icdCodesSorted } from '@/store/clinicStore.js'

const config = {
  title: 'Master Kode ICD',
  singular: 'Kode ICD',
  list: icdCodesSorted,
  columns: [
    { key: 'code', header: 'Kode ICD' },
    { key: 'description', header: 'Deskripsi' },
  ],
  fields: [
    { name: 'code', label: 'Kode ICD', required: true, placeholder: 'Contoh: A09' },
    { name: 'description', label: 'Deskripsi', as: 'textarea', placeholder: 'Deskripsi kode ICD' },
  ],
  create: actions.createIcdCode,
  update: actions.updateIcdCode,
  remove: actions.deleteIcdCode,
  initialSort: { key: 'code', dir: 'asc' },
}

export default function IcdCodePage() {
  return <MasterCrudPage config={config} />
}
