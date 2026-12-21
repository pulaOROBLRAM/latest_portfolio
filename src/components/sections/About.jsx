function About() {
  const languages = ["Python", "JavaScript", "Java", "Kotlin", "PHP", "HTML5", "CSS3"]
  const frameworks = ["React", "FastAPI", "TensorFlow", "TensorFlow Lite", "OpenCV"]
  const mlAi = ["Computer Vision", "Transfer Learning", "CNN Fine-Tuning", "Incremental Learning", "Dataset Auditing", "Data Preprocessing", "LLM Integration", "Edge/On-Device Model Deployment"]
  const tools = ["Git", "GitHub", "Docker", "Postman", "Stripe API", "VS Code", "Agile/Scrum", "QA Testing (E2E, Integration, Regression)"]

  return (
    <section id="about" className="py-16 sm:py-20 lg:py-28 border-t border-gray-100">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-12 lg:gap-20">
        {/* Left column */}
        <div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-gray-900 mb-4 sm:mb-6">
            About me
          </h2>
          <div className="space-y-3 sm:space-y-4 text-sm sm:text-base text-gray-500 leading-relaxed">
            <p>
              I'm a Software Developer and ML Engineer specializing in full-stack web development,
              computer vision (transfer learning &amp; image classification), LLM integration, and backend
              API engineering.
            </p>
            <p>
              I build production-grade systems with React and FastAPI, optimize deep learning models for
              web and mobile deployment, and audit large-scale datasets within Agile teams.
            </p>
            <p>
              Currently a Software Developer at <span className="font-medium text-gray-700">Streamsoft Inc.</span> (May 2025 – Present).
              BS Computer Science, Pampanga State University (2021 – 2025).
            </p>
          </div>
        </div>

        {/* Right column - Skills with responsive wrapping */}
        <div className="space-y-5 sm:space-y-6">
          <div>
            <h3 className="text-xs sm:text-sm font-semibold text-gray-900 uppercase tracking-wide mb-2 sm:mb-3">
              Languages
            </h3>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {languages.map((skill) => (
                <span key={skill} className="px-2.5 sm:px-3 py-1 sm:py-1.5 bg-gray-100 text-gray-700 text-xs sm:text-sm rounded-full">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs sm:text-sm font-semibold text-gray-900 uppercase tracking-wide mb-2 sm:mb-3">
              Frameworks
            </h3>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {frameworks.map((skill) => (
                <span key={skill} className="px-2.5 sm:px-3 py-1 sm:py-1.5 bg-gray-100 text-gray-700 text-xs sm:text-sm rounded-full">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs sm:text-sm font-semibold text-gray-900 uppercase tracking-wide mb-2 sm:mb-3">
              ML & AI
            </h3>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {mlAi.map((skill) => (
                <span key={skill} className="px-2.5 sm:px-3 py-1 sm:py-1.5 bg-gray-100 text-gray-700 text-xs sm:text-sm rounded-full">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs sm:text-sm font-semibold text-gray-900 uppercase tracking-wide mb-2 sm:mb-3">
              Tools
            </h3>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {tools.map((skill) => (
                <span key={skill} className="px-2.5 sm:px-3 py-1 sm:py-1.5 bg-gray-100 text-gray-700 text-xs sm:text-sm rounded-full">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About