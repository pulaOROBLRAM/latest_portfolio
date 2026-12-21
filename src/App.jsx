import { useCallback, useState } from 'react'
import Layout from './components/layout/Layout'
import Hero from './components/sections/Hero'
import About from './components/sections/About'
import Contact from './components/sections/Contact'
import ProjectModal from './components/ProjectModal'

function App() {
  // Modal opened from the hero's floating cards.
  const [selectedProject, setSelectedProject] = useState(null)
  const closeProject = useCallback(() => setSelectedProject(null), [])

  return (
    <Layout
      landing={
        <div className="max-w-7xl mx-auto px-6">
          <Hero onSelectProject={setSelectedProject} />
        </div>
      }
    >
      <div className="max-w-5xl mx-auto px-6">
        <About />
        <Contact />
      </div>
      <ProjectModal project={selectedProject} onClose={closeProject} />
    </Layout>
  )
}

export default App
