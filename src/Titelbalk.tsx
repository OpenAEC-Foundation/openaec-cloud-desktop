import { createSignal, onCleanup, onMount, type JSX } from "solid-js"
import { getCurrentWindow } from "@tauri-apps/api/window"
import { useAppVersie, versieLabel } from "./lib/appversie"

/** Het OpenAEC Foundation-symbool, de kleine versie, in de kleuren voor een donkere achtergrond (Deep Forge). */
export function Symbool(props: { class?: string }) {
  return (
    <svg class={props.class} viewBox="-101 -101 202 202" aria-hidden="true">
      <path fill="#FF9F1C" d="M0 -100L86.60 -50L0 0L-86.60 -50Z" />
      <path fill="#FFFFFF" d="M-86.60 -42.93L-2.83 5.44L-2.83 98.37L-86.60 50Z" />
      <path fill="#6E3507" d="M17.55 12.31L71.88 -19.06L71.88 45.75L17.55 77.12Z" />
      <path fill="#FFCF87" d="M71.88 45.75L17.55 77.12L17.55 14.38Z" />
      <path fill="#E07F08" fill-rule="evenodd" d="M2.83 5.44L86.60 -42.93L86.60 50L2.83 98.37ZM17.55 12.31L71.88 -19.06L71.88 45.75L17.55 77.12Z" />
      <path fill="#F28C0A" d="M-60.62 -1L-29.44 17L-29.44 49L-60.62 31Z" />
    </svg>
  )
}

/**
 * Titelbalk van het hoofdvenster volgens de OpenAEC-standaardschil: 32 px, symbool links, appnaam met versie in het
 * midden, rechts wat er extra bij hoort (de verbonden omgeving) en de eigen vensterknoppen. Slepen en dubbelklikken
 * (maximaliseren) doet Tauri via `data-tauri-drag-region`.
 */
export default function Titelbalk(props: { rechts?: JSX.Element }) {
  const versie = useAppVersie()
  const venster = getCurrentWindow()
  const [gemaximaliseerd, setGemaximaliseerd] = createSignal(false)

  onMount(async () => {
    const bijwerken = () => venster.isMaximized().then(setGemaximaliseerd).catch(() => {})
    bijwerken()
    try {
      const stop = await venster.onResized(bijwerken)
      onCleanup(stop)
    } catch {
      /* buiten Tauri */
    }
  })

  return (
    <header class="titelbalk" data-tauri-drag-region>
      <div class="titelbalk-links" data-tauri-drag-region>
        <Symbool class="titelbalk-symbool" />
      </div>

      <div class="titelbalk-titel" data-tauri-drag-region>
        <span class="woordmerk" data-tauri-drag-region>
          Open<span>AEC</span> Desktop App
        </span>
        <span class="titelbalk-versie" data-tauri-drag-region>
          {versieLabel(versie())}
        </span>
      </div>

      <div class="titelbalk-rechts" data-tauri-drag-region>
        {props.rechts}
        <div class="vensterknoppen">
          <button class="vensterknop" title="Minimaliseren" aria-label="Minimaliseren" tabIndex={-1} onClick={() => venster.minimize()}>
            <svg viewBox="0 0 10 10" aria-hidden="true">
              <path d="M0 5.5h10" />
            </svg>
          </button>
          <button
            class="vensterknop"
            title={gemaximaliseerd() ? "Vorig formaat" : "Maximaliseren"}
            aria-label={gemaximaliseerd() ? "Vorig formaat" : "Maximaliseren"}
            tabIndex={-1}
            onClick={() => venster.toggleMaximize()}
          >
            <svg viewBox="0 0 10 10" aria-hidden="true">
              {gemaximaliseerd() ? <path d="M0.5 2.5h7v7h-7zM2.5 2.5v-2h7v7h-2" /> : <path d="M0.5 0.5h9v9h-9z" />}
            </svg>
          </button>
          {/* Sluiten verbergt het venster: de app blijft in het systeemvak synchroniseren. */}
          <button class="vensterknop sluiten" title="Sluiten" aria-label="Sluiten" tabIndex={-1} onClick={() => venster.close()}>
            <svg viewBox="0 0 10 10" aria-hidden="true">
              <path d="M0.5 0.5l9 9M9.5 0.5l-9 9" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}
