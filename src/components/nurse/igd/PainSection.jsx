import { Panel, Bar, DashedBox, Req } from './IgdParts.jsx'
import { FieldError } from '@/components/Fields.jsx'

/**
 * Pengkajian Nyeri (level 1-10 + face), Lokasi Nyeri (checkbox positions) and Terapi.
 * Props: f (useForm), levels (painLevelsSorted), positions (painPositionsSorted).
 */
export default function PainSection({ f, levels, positions }) {
  const { values, set, errors } = f
  const selected = levels.find((l) => String(l.id) === String(values.painLevel))
  const picked = values.painPositions
  const toggle = (id) => set('painPositions', picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id])
  return (
    <>
      <Panel>
        <div className="col-md-12 px-0"><Bar color="secondary">PENGKAJIAN NYERI</Bar></div>
        <div className="col-md-10 border p-3">
          <div className="d-flex align-items-center justify-content-between px-md-3 flex-wrap gap-2">
            {levels.map((l) => {
              const active = selected?.id === l.id
              return (
                <button
                  type="button"
                  key={l.id}
                  className="btn p-0 d-flex align-items-center justify-content-center rounded-circle"
                  style={{ width: 64, height: 64, border: active ? '2px dashed grey' : '2px solid transparent', background: active ? '#f1f1f1' : 'transparent' }}
                  onClick={() => set('painLevel', l.id)}
                  aria-pressed={active}
                  aria-label={`Tingkat nyeri ${l.level}`}
                >
                  <h1 className="mb-0" style={{ fontSize: 34 }}>{l.level}</h1>
                </button>
              )
            })}
          </div>
          <FieldError error={errors.painLevel} />
        </div>
        <div className="col-md-2 border p-3">
          <div className="d-flex flex-column align-items-center justify-content-center gap-2" style={{ minHeight: 128 }}>
            {selected?.icon && <img src={selected.icon} style={{ width: 70 }} alt="Emote" />}
            <h1 className="mb-0 text-center" style={{ fontSize: 16 }}>{selected?.title}</h1>
          </div>
        </div>
      </Panel>

      <div className="row g-3">
        <div className="col-md-8">
          <DashedBox title="Lokasi Nyeri">
            <div className="d-flex justify-content-between gap-3 flex-wrap">
              <img src="/assets/img/icon-body.png" className="w-auto" style={{ maxHeight: 360, maxWidth: '100%' }} alt="Ikon Lokasi Nyeri" />
              <div className="d-flex flex-column gap-2 flex-grow-1" style={{ maxWidth: 320 }}>
                <h4 className="p-0">Pilih Posisi Nyeri :</h4>
                {positions.map((p) => (
                  <div key={p.id} className="d-flex align-items-center gap-3">
                    <input type="checkbox" id={`pos-${p.id}`} className="form-check-input m-0" style={{ width: 20, height: 20 }} checked={picked.includes(p.id)} onChange={() => toggle(p.id)} />
                    <label className="form-check-label" htmlFor={`pos-${p.id}`}>{p.position}</label>
                  </div>
                ))}
                <FieldError error={errors.painPositions} />
              </div>
            </div>
          </DashedBox>
        </div>
        <div className="col-md-4">
          <DashedBox title={<>Terapi / Tindakan <Req /></>}>
            <textarea rows={10} className={`form-control py-2 m-0 ${errors.therapy ? 'is-invalid' : ''}`} placeholder="Masukkan Terapi / Tindakan" value={values.therapy} onChange={(e) => set('therapy', e.target.value)} />
            <FieldError error={errors.therapy} />
          </DashedBox>
        </div>
      </div>
    </>
  )
}
