import MasterCrudPage from '@/components/admin/MasterCrudPage.jsx'
import { actions, painLevelsSorted } from '@/store/clinicStore.js'

const ICONS = [1, 2, 3, 4, 5, 6].map((n) => ({ value: `/assets/img/emote/emote-${n}.png`, label: `Ikon ${n}` }))

const config = {
  title: 'Master Tingkat Nyeri',
  singular: 'Tingkat Nyeri',
  list: painLevelsSorted,
  columns: [
    { key: 'level', header: 'Level' },
    { key: 'title', header: 'Judul' },
    {
      key: 'icon', header: 'Ikon', sortable: false, searchable: false,
      render: (r) => (r.icon ? <img src={r.icon} alt={r.title} width={36} height={36} /> : '-'),
    },
  ],
  fields: [
    { name: 'title', label: 'Judul', required: true, placeholder: 'Contoh: Nyeri Ringan' },
    { name: 'level', label: 'Level (0-10)', required: true, type: 'number', min: 0, max: 10 },
    { name: 'icon', label: 'Ikon', options: ICONS, help: 'Ikon ekspresi yang ditampilkan pada form perawat.' },
  ],
  create: actions.createPainLevel,
  update: actions.updatePainLevel,
  remove: actions.deletePainLevel,
  initialSort: { key: 'level', dir: 'asc' },
  modalSize: 'sm',
}

export default function PainLevelPage() {
  return <MasterCrudPage config={config} />
}
