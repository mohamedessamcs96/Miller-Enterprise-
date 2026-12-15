import { millerPlanetSVG } from './millerPlanet.js'

const FILM_URL = 'https://en.wikipedia.org/wiki/Interstellar_(film)'

// Built once: a fixed drawing with gentle CSS animation (the wave rises, ripples spread).
const SVG = millerPlanetSVG({ viewBox: '-40 30 1280 520', astro: 760, animate: true, id: 'site' })

/**
 * Our own drawing of Miller's planet, in the mood of the film's ocean world.
 * Not a film still: studio images need a licence to use on a company site.
 */
export default function MillerScene() {
  return (
    <figure className="scene">
      <div className="scene-art">
        {/* Static markup from our own module, no user input. */}
        <div className="scene-svg" dangerouslySetInnerHTML={{ __html: SVG }} />
        <p className="scene-title">Miller's Planet</p>
        <p className="scene-tagline">1 Hour = 7 Years</p>
      </div>
      <figcaption>
        <strong>An imaginary planet.</strong> Miller is the ocean planet from the film <em>Interstellar</em> (2014), where
        one hour on the planet is seven years on Earth. We borrowed the idea, not the planet.{' '}
        <a href={FILM_URL} target="_blank" rel="noreferrer" className="link-arrow">About the film →</a>
      </figcaption>
    </figure>
  )
}
