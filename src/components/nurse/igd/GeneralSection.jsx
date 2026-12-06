import { Panel, Bar, AreaRow, Req } from './IgdParts.jsx'
import { FieldError } from '@/components/Fields.jsx'

/** GENERAL IMPRESSION: keluhan utama + orientasi. Props: f (useForm). */
export default function GeneralSection({ f }) {
  const { values, set, errors } = f
  return (
    <Panel>
      <div className="col-md-12 px-0"><Bar color="secondary">GENERAL IMPRESSION</Bar></div>
      <div className="col-md-6 border p-3">
        <AreaRow f={f} name="mainComplaint" label="Keluhan Utama" placeholder="Masukkan Keluhan Utama Pasien" />
      </div>
      <div className="col-md-6 border p-3">
        <div className="form-group row mb-1">
          <label className="control-label col-sm-12 mb-2">Orientasi (Tempat, Waktu dan Orang) <Req /></label>
          <div className="col-sm-4 mb-2 mb-sm-0">
            <div className="d-flex align-items-center gap-4 flex-wrap">
              {['Ya', 'Tidak'].map((v) => (
                <div key={v} className="d-flex align-items-center gap-2">
                  <input type="radio" id={`orientation-${v}`} className="form-check-input m-0" style={{ width: 20, height: 20 }} checked={values.orientation === v} onChange={() => set('orientation', v)} />
                  <label className="form-check-label" htmlFor={`orientation-${v}`}>{v}</label>
                </div>
              ))}
            </div>
            <FieldError error={errors.orientation} />
          </div>
          <div className="col-sm-8">
            <textarea className="form-control py-2 m-0" rows={5} placeholder="Masukkan Orientasi" value={values.additionalDescription} onChange={(e) => set('additionalDescription', e.target.value)} />
          </div>
        </div>
      </div>
    </Panel>
  )
}
