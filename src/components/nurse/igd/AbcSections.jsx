import { Panel, Half, Bar, RadioRow, AreaRow } from './IgdParts.jsx'

/** Layout shared by Airway / Breathing / Circulation: left = radios (children), right = "Diagnosa" criteria. */
function AbcPanel({ f, color, title, prefix, children }) {
  return (
    <Panel>
      <Half>
        <Bar color={color} light>{title}</Bar>
        <div className="p-3">
          {children}
          <AreaRow f={f} name={`${prefix}AnotherComplaint`} label="Keluhan Lainnya" placeholder="Masukkan Keluhan Lainnya" className="mb-0" />
        </div>
      </Half>
      <Half>
        <Bar color={color} light>Diagnosa</Bar>
        <div className="p-3">
          <AreaRow f={f} name={`${prefix}ResultCriteria`} label="Kriteria Hasil" placeholder="Masukkan Kriteria Hasil" />
        </div>
      </Half>
    </Panel>
  )
}

export function AirwaySection({ f }) {
  return (
    <AbcPanel f={f} color="danger" title="AIRWAY" prefix="airway">
      <RadioRow f={f} name="airway" label="Jalan Nafas" options={[['Paten'], ['Tidak Paten']]} />
      <RadioRow f={f} name="obstruction" label="Obstruksi" options={[['Lidah'], ['Cairan'], ['Benda Asing']]} />
      <RadioRow f={f} name="breathSound" label="Suara Nafas" options={[['Paten'], ['Gurgling']]} />
    </AbcPanel>
  )
}

export function BreathingSection({ f }) {
  return (
    <AbcPanel f={f} color="warning" title="BREATHING" prefix="breathing">
      <RadioRow f={f} name="chestMovement" label="Gerakan Dada" options={[['Simetris'], ['Asimetris']]} />
      <RadioRow f={f} name="breathingRhythm" label="Irama Nafas" options={[['Cepat'], ['Dangkal'], ['Normal']]} />
      <RadioRow f={f} name="breathingPattern" label="Pola Nafas" options={[['Teratur'], ['Tidak Teratur']]} />
      <RadioRow f={f} name="chestMuscle" label="Reaksi Otot Dada" options={[['Ada'], ['N/A']]} />
      <RadioRow f={f} name="shortnessBreath" label="Sesak Nafas" options={[['Ada'], ['N/A'], ['RR']]} />
    </AbcPanel>
  )
}

export function CirculationSection({ f }) {
  return (
    <AbcPanel f={f} color="success" title="CIRCULATION" prefix="circulation">
      <RadioRow f={f} name="pulse" label="Nadi" options={[['Teraba'], ['Tidak Teraba']]} />
      <RadioRow f={f} name="cyanosis" label="Sianosis" options={[['Ya'], ['Tidak']]} />
      <RadioRow f={f} name="crt" label="CRT" options={[['< 2', '< 2 Detik'], ['> 2', '> 2 Detik']]} />
      <RadioRow f={f} name="bleeding" label="Pendarahan" options={[['Ya'], ['Tidak Ada']]} />
    </AbcPanel>
  )
}
