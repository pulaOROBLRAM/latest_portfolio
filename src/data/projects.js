// Single source of truth for projects: used by the hero's floating cards and the Work grid.
// `logo` is a transparent-background version of `image` for the hero cards.

export const projects = [
  {
    id: 1,
    title: 'myskinvue.ai',
    category: 'Web app · React, FastAPI',
    year: '2026',
    description:
      'An AI-powered dermatology platform leveraging Gemini to deliver clinically validated assessments and highly personalized skincare regimens.',
    image: 'images/myskinvue.png',
    logo: 'images/myskinvue-logo.png',
    contributions: [
      'Designed and built a responsive UI/UX that adapts across desktop, tablet, and mobile viewports while adhering to Americans with Disabilities Act (ADA) accessibility standards.',
      'Researched, analyzed, and integrated data frameworks for a new suite of assessments, successfully launching them within the application.',
      'Enforced strict server-side payload validation and security controls — including payload dimensions, image types, and content MIME types — to protect API endpoints against malformed or malicious requests.',
      'Authored and executed manual and automated end-to-end (E2E) test suites to guarantee cross-browser reliability and seamless user flow integrity.',
      'Conducted rigorous QA testing and validation on new assessments and AI model performance, ensuring maximum accuracy and system reliability.',
    ],
  },
  {
    id: 2,
    title: 'Skinsight AI v1',
    category: 'Web app · ML',
    year: '2025',
    description:
      'An ML-powered skin analysis tool that delivers personalized recommendations based on user photos, offering a smart initial assessment that seamlessly connects you with skincare professionals. Built on a multi-model CNN inference system (Python, FastAPI, React) that classifies 20 common skin conditions.',
    image: 'images/skinsight.png',
    logo: 'images/skinsight-logo.png',
    contributions: [
      'Designed and developed the initial version of the app with a FastAPI backend for secure image uploads, preprocessing, and ML inference.',
      'Collaborated in an Agile team to gather requirements and iterate on features across development cycles.',
      'Integrated the skin analysis ML model after auditing datasets to validate quality and accuracy.',
      'Engineered a multi-model inference architecture using 6 specialized models to analyze dermatological image data and classify 20 common skin conditions.',
      'Curated, cleaned, and audited online dermatological datasets for CNN fine-tuning, resolving severe overfitting and raising performance from ~80% training / 26% validation accuracy to 100% training / 84% validation accuracy.',
      'Identified and removed mislabeled and low-quality samples to improve validation reliability and model performance.',
      'Conducted end-to-end, integration, and regression testing to ensure stability and compliance before release.',
    ],
  },
  {
    id: 4,
    title: 'SKANS — Skin disease detection on Android',
    category: 'Mobile app · ML',
    year: '',
    description:
      'An Android app (Java, TensorFlow Lite, OpenCV) that runs an on-device transfer-learning model to classify 8 skin disease categories offline.',
    image: '',
    contributions: [
      'Engineered and deployed an on-device TensorFlow Lite model using transfer learning to classify 8 skin disease categories, achieving ≥95% validation accuracy.',
      'Designed end-to-end mobile ML pipelines covering image preprocessing, model fine-tuning, quantization/optimization, and offline inference for real-time decision support.',
      'Curated a hybrid dataset of web-scraped and personally captured clinical images to improve generalization across diverse lighting conditions and skin tones.',
      'Tuned the model architecture for mobile hardware constraints, balancing inference latency, memory footprint, and predictive accuracy on Android devices.',
    ],
  },
  {
    id: 5,
    title: 'CCS Inventory System',
    category: 'Inventory system · Pampanga State University',
    year: '',
    description:
      'An equipment inventory system for the College of Computing Studies with QR code asset tagging and hardware scanner integration.',
    image: '',
    contributions: [
      'Engineered the end-to-end system architecture and authored technical documentation, including ERDs, system flowcharts, and process diagrams.',
      'Integrated a QR code library to automate unique asset tag generation and real-time item scanning for equipment tracking and inventory audits.',
      'Deployed the application across CCS department machines with dedicated hardware QR code scanner integration.',
    ],
  },
]
