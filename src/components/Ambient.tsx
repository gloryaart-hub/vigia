import { LogoIcon } from './Logo'
import './Ambient.css'

/**
 * The light behind everything: the arrows of the logo, very large, over a glow.
 * While something needs someone, part of the light turns red. It only goes with what
 * the page already says in words.
 */
export function Ambient({ alert = false }: { alert?: boolean }) {
  return (
    <div className={`ambient ${alert ? 'ambient--alert' : ''}`} aria-hidden>
      <LogoIcon className="ambient__beams" />
      <span className="ambient__alert" />
    </div>
  )
}
