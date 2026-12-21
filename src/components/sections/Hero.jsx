import portrait from '../../assets/me2.webp'
import { projects } from '../../data/projects'

// Where each project floats around the portrait on large screens (percent of the hero).
// Below `lg` the cards become a swipeable strip, so these only apply on desktop.
const CARD_W = 'clamp(11.5rem, 15.5vw, 13.5rem)'
const FLOAT_LAYOUT = {
  1: { side: 'left', x: '2%', y: '40%' },
  4: { side: 'left', x: '7%', y: '70%' },
  5: { side: 'right', x: '2%', y: '40%' },
  2: { side: 'right', x: '7%', y: '70%' },
}

function splitTitle(title) {
  const [name, subtitle] = title.split(' — ')
  return { name, subtitle }
}

function ProjectCard({ project, onSelect }) {
  const { name, subtitle } = splitTitle(project.title)
  const label = `Open project: ${project.title}`
  const logo = project.logo || project.image

  return (
    <button
      type="button"
      className="hero-card"
      onClick={() => onSelect(project)}
      aria-label={label}
    >
      <span className="hero-card__eyebrow">{project.category.split(' · ')[0]}</span>
      {logo ? (
        <span className="hero-card__logo">
          <img src={logo} alt="" draggable="false" />
        </span>
      ) : (
        <span className="hero-card__title hero-card__title--lg">{name}</span>
      )}
      <span className="hero-card__desc">{subtitle ?? project.description}</span>
    </button>
  )
}

function Hero({ onSelectProject }) {
  return (
    <section id="hero" className="hero">
      <div className="hero__intro">
        <h1 className="hero__title">
          <span className="hero__title-primary">I'm Enrich Laxina.</span>{' '}
          <span className="hero__title-accent">I design &amp; build intelligent software.</span>
        </h1>

        <p className="hero__meta">Based in the Philippines · Open to remote</p>
      </div>

      <div className="hero__stage">
        <img
          src={portrait}
          alt="Portrait of Enrich Laxina"
          className="hero__portrait"
          width="892"
          height="1152"
          fetchPriority="high"
        />
      </div>

      <p className="hero__works-hint" aria-hidden="true">
        My works <span className="hero__works-hint-arrow">→</span>
      </p>

      <ul className="hero__projects" aria-label="Featured projects">
        {projects.map((project, index) => {
          const pos = FLOAT_LAYOUT[project.id] ?? { side: 'left', x: '0%', y: '50%' }
          return (
            <li
              key={project.id}
              className="hero__project"
              style={{
                '--card-x': pos.x,
                '--card-y': pos.y,
                '--card-w': CARD_W,
                '--card-i': index,
              }}
              data-side={pos.side}
            >
              <div className="hero__project-float">
                <ProjectCard project={project} onSelect={onSelectProject} />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default Hero
