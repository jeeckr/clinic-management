import MasterCrudPage from '@/components/admin/MasterCrudPage.jsx'
import { actions, painPositionsSorted } from '@/store/clinicStore.js'

const config = {
  title: 'Master Posisi Nyeri',
  singular: 'Posisi Nyeri',
  list: painPositionsSorted,
  columns: [
    { key: 'sequence', header: 'Urutan' },
    { key: 'position', header: 'Posisi Nyeri' },
  ],
  fields: [
    { name: 'position', label: 'Posisi Nyeri', required: true, placeholder: 'Contoh: Kepala' },
    { name: 'sequence', label: 'Urutan', type: 'number', min: 1, placeholder: 'Urutan tampil' },
  ],
  create: actions.createPainPosition,
  update: actions.updatePainPosition,
  remove: actions.deletePainPosition,
  initialSort: { key: 'sequence', dir: 'asc' },
  modalSize: 'sm',
}

export default function PainPositionPage() {
  return <MasterCrudPage config={config} />
}
