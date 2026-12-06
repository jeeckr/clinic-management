import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { actions, patientsList, useClinicState } from '@/store/clinicStore.js'
import { genderLabel } from '@/store/format.js'
import { formatDate } from '@/store/dates.js'
import { notifyResult } from '@/components/Toast.jsx'
import { useConfirm } from '@/components/ConfirmModal.jsx'
import DataTable from '@/components/DataTable.jsx'

export default function PatientListPage() {
  const s = useClinicState()
  const confirm = useConfirm()
  const patients = useMemo(() => patientsList(s), [s])

  const remove = async (p) => {
    const yes = await confirm({ title: 'Hapus Pasien', message: 'Apa anda yakin menghapus pasien ini ?', confirmText: 'Hapus' })
    if (yes) notifyResult(actions.deletePatient(p.id), 'Data Berhasil Dihapus!')
  }

  const visit = async (p, careType) => {
    const yes = await confirm({ title: 'Daftar Berobat', message: `Daftarkan ${p.name} ke ${careType}?`, confirmText: 'Daftarkan', variant: 'primary' })
    if (yes) notifyResult(actions.registerVisit(p.id, careType), `Pasien Berhasil Didaftarkan (${careType})!`)
  }

  const columns = [
    { key: 'medicalNumber', header: 'No. RM', render: (p) => <span className="fw-bolder">{p.medicalNumber}</span> },
    { key: 'nik', header: 'NIK', className: 'text-center', headerClassName: 'text-center' },
    { key: 'name', header: 'Nama Pasien' },
    { key: 'aliasName', header: 'Nama Alias' },
    { key: 'type', header: 'Jenis Pasien', className: 'text-center', headerClassName: 'text-center' },
    { key: 'gender', header: 'Jenis Kelamin', className: 'text-center', headerClassName: 'text-center', accessor: (p) => genderLabel(p.gender) },
    { key: 'phoneNumber', header: 'Telepon', className: 'text-center', headerClassName: 'text-center', render: (p) => p.phoneNumber || '-' },
    { key: 'createdAt', header: 'Tanggal Registrasi', className: 'text-center', headerClassName: 'text-center', accessor: (p) => p.createdAt, searchValue: (p) => formatDate(p.createdAt), render: (p) => formatDate(p.createdAt) },
    {
      key: 'actions', header: 'Aksi', sortable: false, searchable: false, className: 'text-center', headerClassName: 'text-center',
      render: (p) => (
        <div className="d-flex align-items-center justify-content-center gap-2">
          <div className="btn-group" role="group" aria-label="Daftar berobat">
            <button type="button" className="btn btn-danger btn-sm" disabled={!!p.openRecord} title={p.openRecord ? 'Masih ada kunjungan aktif' : 'Daftar IGD'} onClick={() => visit(p, 'IGD')}>IGD</button>
            <button type="button" className="btn btn-info btn-sm text-white" disabled={!!p.openRecord} title={p.openRecord ? 'Masih ada kunjungan aktif' : 'Daftar Rawat Jalan'} onClick={() => visit(p, 'Rawat Jalan')}>RJ</button>
          </div>
          <Link to={`/staff/pasien/${p.id}/ubah`} className="btn btn-warning rounded-2 px-3" title="Ubah" aria-label="Ubah"><i className="ri-edit-line text-white" /></Link>
          <Link to={`/staff/pasien/${p.id}`} className="btn btn-secondary rounded-2 px-3" title="Detail / Daftar Berobat" aria-label="Detail"><i className="ri-eye-line text-white" /></Link>
          <button type="button" className="btn btn-danger rounded-2 px-3" title="Hapus" aria-label="Hapus" onClick={() => remove(p)}><i className="ri-delete-bin-line" /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="card">
      <div className="card-header d-flex flex-wrap gap-2 align-items-center justify-content-between">
        <h4 className="card-title mb-0">Data Pasien</h4>
        <Link to="/staff/pendaftaran-pasien" className="btn btn-primary rounded-2 d-flex align-items-center gap-1">Daftar Pasien</Link>
      </div>
      <div className="card-body">
        <DataTable columns={columns} data={patients} searchPlaceholder="No. RM / NIK / nama" />
      </div>
    </div>
  )
}
