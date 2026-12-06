import MasterCrudPage from '@/components/admin/MasterCrudPage.jsx'
import { actions } from '@/store/clinicStore.js'
import { DISEASE_CLASSIFICATIONS, DISEASE_TYPES } from '@/store/constants.js'

const config = {
  title: 'Master Penyakit',
  singular: 'Penyakit',
  list: (s) => s.diseases,
  columns: [
    { key: 'code', header: 'Kode' },
    { key: 'name', header: 'Nama Penyakit' },
    { key: 'type', header: 'Jenis' },
    { key: 'classification', header: 'Klasifikasi' },
    { key: 'description', header: 'Deskripsi' },
  ],
  fields: [
    { name: 'name', label: 'Nama Penyakit', required: true },
    { name: 'code', label: 'Kode Penyakit', required: true },
    { name: 'type', label: 'Jenis Penyakit', required: true, options: DISEASE_TYPES },
    { name: 'classification', label: 'Klasifikasi', required: true, options: DISEASE_CLASSIFICATIONS },
    { name: 'description', label: 'Deskripsi', as: 'textarea' },
  ],
  create: actions.createDisease,
  update: actions.updateDisease,
  remove: actions.deleteDisease,
  initialSort: { key: 'name', dir: 'asc' },
}

export default function DiseasePage() {
  return <MasterCrudPage config={config} />
}
