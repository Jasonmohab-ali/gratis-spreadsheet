'use client'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Plus,
  Download,
  FolderOpen,
  Trash2,
  FileText,
  Sheet,
  Presentation,
  FilePenLine,
  HardDrive,
  Search,
  MonitorDown,
  ArrowRight,
  FileCheck2,
  FilePlus2,
} from 'lucide-react'
import { app } from './config.mjs'
import { omzetten } from '../../mcp/scriptc/omzetten.ts'
import { disk } from './disk.mjs'

type Entry = {
  name: string
  path: string
  modified: number
  size: number
  uid: string
}
const fs = disk(app.slug)
const Icon = (
  {
    xlsx: Sheet,
    docx: FileText,
    pptx: Presentation,
    pdf: FilePenLine,
  } as Record<string, typeof Sheet>
)[app.ext]
const format = app.ext.toUpperCase()
const example = (
  {
    xlsx: 'Maandbegroting',
    docx: 'Zakelijke brief',
    pptx: 'Projectvoorstel',
    pdf: 'Inschrijfformulier',
  } as Record<string, string>
)[app.ext]
const heading = (
  {
    xlsx: 'Rekenblad maken of bewerken',
    docx: 'Document maken of bewerken',
    pptx: 'Presentatie maken of bewerken',
    pdf: 'Pdf maken of bewerken',
  } as Record<string, string>
)[app.ext]
const source = 'https://github.com/Jasonmohab-ali/' + app.repo
function editor(path: string) {
  return '/bewerken/index.html#/edit/' + encodeURIComponent(path)
}
function size(n: number) {
  return (
    Intl.NumberFormat('nl-NL', { maximumFractionDigits: 1 }).format(
      n < 1048576 ? n / 1024 : n / 1048576,
    ) + (n < 1048576 ? ' kB' : ' MB')
  )
}
const date = new Intl.DateTimeFormat('nl-NL', {
  dateStyle: 'medium',
  timeStyle: 'short',
})
export default function Library() {
  const [files, setFiles] = useState<Entry[]>([])
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [state, setState] = useState('Alleen op dit apparaat')
  const [busy, setBusy] = useState(false)
  const [native, setNative] = useState(false)
  const [notice, setNotice] = useState('')
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const create = useRef<HTMLAnchorElement>(null)
  async function refresh() {
    try {
      setFiles(
        (await fs.readdir(app.folder)).filter(
          (entry: { is_dir?: boolean; name: string }) =>
            !entry.is_dir && entry.name.toLowerCase().endsWith('.' + app.ext),
        ),
      )
    } catch {
      setError(
        'Lokale opslag is geblokkeerd. Geef deze app toegang tot browseropslag om bestanden te bewaren.',
      )
    }
  }
  useEffect(() => {
    const load = () => void refresh()
    const restore = () => {
      setBusy(false)
      load()
    }
    window.addEventListener('pageshow', restore)
    window.addEventListener('focus', load)
    load()
    let active = true
    async function offline() {
      if (location.protocol === 'zero:') {
        setNative(true)
        setState('Offline beschikbaar')
        return
      }
      if (!('serviceWorker' in navigator)) return
      setState('Offline instellen…')
      try {
        const registration = await navigator.serviceWorker.register('/sw.js')
        const installing = registration.installing
        if (installing && !registration.active) {
          await new Promise<void>((resolve, reject) => {
            function check() {
              if (installing?.state === 'redundant') reject()
              if (installing?.state === 'activated') resolve()
            }
            installing?.addEventListener('statechange', check)
            check()
          })
        }
        await navigator.serviceWorker.ready
        if (active) setState('Offline beschikbaar')
      } catch {
        if (active) setState('Offline installeren mislukt')
      }
    }
    void offline()
    return () => {
      active = false
      window.removeEventListener('pageshow', restore)
      window.removeEventListener('focus', load)
    }
  }, [])
  async function add(file?: File) {
    if (busy) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      if (!file) {
        const res = await fetch('/voorbeeld.' + app.ext)
        if (!res.ok) throw Error('Het voorbeeld is niet beschikbaar.')
        file = new File([await res.blob()], example + '.' + app.ext)
      }
      if (/[/\\]/.test(file.name))
        throw Error('Kies een bestand zonder schuine strepen in de naam.')
      const achtervoegsel = file.name
        .slice(file.name.lastIndexOf('.'))
        .toLowerCase()
      if (['.csv', '.tsv'].includes(achtervoegsel)) {
        if (file.size > 256 * 1024)
          throw Error('Kies een tekstbestand van maximaal 256 KiB.')
        const inhoud = await file.arrayBuffer()
        let tekst: string
        try {
          tekst = new TextDecoder('utf-8', { fatal: true }).decode(inhoud)
        } catch {
          throw Error(
            'De tekencodering is onbekend. Sla het bestand op als UTF-8 en probeer het opnieuw.',
          )
        }
        const naam =
          file.name.slice(0, -achtervoegsel.length).trim() || 'Naamloos'
        file = new File([new Uint8Array(omzetten(tekst))], naam + '.' + app.ext)
      }
      if (!file.name.toLowerCase().endsWith('.' + app.ext))
        throw Error('Kies een bestand van het type ' + format + ', CSV of TSV.')
      if (!file.size || file.size > 100 * 1024 * 1024)
        throw Error('Kies een niet-leeg bestand van maximaal 100 MB.')
      const header = new TextDecoder().decode(
        await file.slice(0, 1024).arrayBuffer(),
      )
      if (
        app.ext === 'pdf' ? !header.includes('%PDF-') : !header.startsWith('PK')
      )
        throw Error(
          'De inhoud komt niet overeen met het gekozen bestandsformaat.',
        )
      const entry = await fs.write(app.folder + '/' + file.name, file, {
        dedupeName: true,
      })
      location.assign(editor(entry.path))
    } catch (e) {
      setError(
        e instanceof Error && !(e instanceof DOMException)
          ? e.message
          : 'Importeren mislukt. Controleer de vrije ruimte op je apparaat.',
      )
      setBusy(false)
    }
  }
  async function download(entry: Entry) {
    try {
      setError('')
      setNotice('')
      const url = URL.createObjectURL(await fs.read(entry.path))
      const a = document.createElement('a')
      a.href = url
      a.download = entry.name
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 60000)
      if (native) setNotice('Kijk in de map Downloads voor je kopie.')
    } catch {
      setError('Downloaden mislukt. Controleer of het bestand nog bestaat.')
    }
  }
  async function remove(entry: Entry) {
    if (
      !confirm('‘' + entry.name + '’ definitief van dit apparaat verwijderen?')
    )
      return
    try {
      await fs.delete(entry.path)
      setError('')
      setQuery('')
      await refresh()
      create.current?.focus()
      setNotice('Bestand verwijderd')
    } catch {
      setError(
        'Verwijderen mislukt. Vernieuw de pagina en probeer het opnieuw.',
      )
    }
  }
  const visible = files.filter((f) =>
    f.name.toLocaleLowerCase('nl').includes(query.toLocaleLowerCase('nl')),
  )
  return (
    <>
      <header>
        <div className="bar">
          <span className="brand">
            <i>
              <Icon size={23} />
            </i>
            {app.title}
          </span>
          <span className="state" role="status">
            <HardDrive size={17} />
            {state}
          </span>
        </div>
      </header>
      <main
        className={dragging ? 'drop' : ''}
        onDragOver={(event) => {
          if (event.dataTransfer.types.includes('Files')) {
            event.preventDefault()
            setDragging(true)
          }
        }}
        onDragLeave={(event) => {
          if (
            !(event.relatedTarget instanceof Node) ||
            !event.currentTarget.contains(event.relatedTarget)
          )
            setDragging(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          const files = event.dataTransfer.files
          if (files.length === 1) void add(files[0])
          else setError('Sleep één bestand tegelijk hierheen.')
        }}
      >
        <section aria-labelledby="create">
          <h1 id="create">{heading}</h1>
          <div className="actions">
            <a
              ref={create}
              className="tile primary"
              href="/bewerken/index.html#/new"
            >
              <FilePlus2 size={26} />
              <b>
                Nieuw{app.ext === 'pptx' ? 'e' : ''} {app.single}
              </b>
              <Plus className="corner" />
            </a>
            <button
              className="tile"
              disabled={busy}
              onClick={() => input.current?.click()}
            >
              <FolderOpen size={26} />
              <b>{format} of CSV openen</b>
              <ArrowUpRight className="corner" />
            </button>
            <input
              type="file"
              hidden
              ref={input}
              aria-label={
                'Kies een bestand van het type ' + format + ', CSV of TSV'
              }
              accept={'.' + app.ext + ',.csv,.tsv'}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void add(file)
                e.target.value = ''
              }}
            />
            <button
              className="tile example"
              disabled={busy}
              onClick={() => add()}
            >
              <FileCheck2 size={26} />
              <b>{example}</b>
              <span>Voorbeeld</span>
            </button>
          </div>
          <p className="hint">
            {native
              ? 'Je werkt met een lokale kopie. Met de downloadknop bewaar je een bestand in Downloads.'
              : 'Je werkt met een lokale kopie. Download je werk voordat je browsergegevens wist.'}
          </p>
          {error && <p role="alert">{error}</p>}
        </section>
        <section aria-labelledby="files">
          <div role="status">{notice}</div>
          <div className="row">
            <h2 id="files">Mijn bestanden</h2>
            {files.length > 0 && (
              <label className="search">
                <Search size={18} />
                <input
                  type="search"
                  aria-label="Zoeken in mijn bestanden"
                  placeholder="Bestanden zoeken"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
            )}
          </div>
          {visible.length === 0 ? (
            <div className="empty">
              <Icon size={38} strokeWidth={1.4} />
              <strong>
                {query ? 'Geen bestanden gevonden' : 'Nog geen bestanden'}
              </strong>
              <p>
                {query
                  ? 'Probeer een andere zoekterm.'
                  : 'Na het opslaan vind je je werk hier terug.'}
              </p>
            </div>
          ) : (
            <ul>
              {visible.map((f) => (
                <li key={f.uid}>
                  <a href={editor(f.path)}>
                    <Icon />
                    <span>
                      <b>{f.name}</b>
                      <small>
                        {date.format(f.modified)} · {size(f.size)}
                      </small>
                    </span>
                  </a>
                  <button
                    title="Downloaden"
                    aria-label={'Download ' + f.name}
                    onClick={() => download(f)}
                  >
                    <Download size={19} />
                  </button>
                  <button
                    title="Verwijderen"
                    aria-label={'Verwijder ' + f.name}
                    onClick={() => remove(f)}
                  >
                    <Trash2 size={18} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <details>
          <summary>Hoe open ik een CSV- of TSV-bestand?</summary>
          <p>
            Kies <strong>{format} of CSV openen</strong> en selecteer een .csv-
            of .tsv-bestand in UTF-8 van maximaal 256 KiB. Je origineel blijft
            intact.
          </p>
          <p>
            Gebruik de eerste rij voor kolomnamen. Scheid de velden met een
            puntkomma, komma of tab. Gebruik een puntkomma als bedragen een
            decimale komma hebben. Zet codes met voorloopnullen tussen dubbele
            aanhalingstekens. Tekst die met = begint blijft tekst.
          </p>
        </details>
        <details>
          <summary>Hoe gebruik ik {app.title} offline?</summary>
          {native ? (
            <p>
              Dit programma werkt zonder internet. Je bestanden blijven in deze
              app op je computer. Met Ctrl+S sla je wijzigingen op. Download een
              kopie om die in een ander programma te openen.
            </p>
          ) : (
            <>
              <p>
                Open deze pagina met internet en wacht op ‘Offline beschikbaar’.
                Daarna kun je in dezelfde browser verder. Via het browsermenu
                kun je de app installeren als je browser dat ondersteunt.
              </p>
              <p>
                Gebruik Ctrl+S of de opslagknop in de editor. Bestanden blijven
                in dit browserprofiel. Gebruik de downloadknop naast je bestand
                voor een eigen kopie.
              </p>
            </>
          )}
        </details>
      </main>
      <footer>
        <span>{app.alt}-alternatief · Geen account nodig</span>
        <a href="/BRONNEN.txt">Licenties</a>
        {!native && (
          <a href={source + '/releases/latest'}>
            <MonitorDown size={17} />
            Linux-versie
          </a>
        )}
        <a href={source}>
          Broncode <ArrowRight size={16} />
        </a>
      </footer>
    </>
  )
}
