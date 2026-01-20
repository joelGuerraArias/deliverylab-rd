// Mock responses for testing or fallback when API is unavailable
export const mockResponses = {
  greeting: `Welcome to GProtocol v1.2.7. I am your advanced neural interface into the collective intelligence network. How may I assist your inquiry today?`,
  
  quantum: `Quantum computing uses quantum bits or qubits instead of classical bits. While classical bits can only be 0 or 1, qubits can exist in multiple states simultaneously through superposition. 

This allows quantum computers to process vast amounts of information and solve complex problems much faster than traditional computers.

Key quantum computing concepts include:

1. Superposition: Qubits can exist in multiple states at once
2. Entanglement: Qubits can be linked together, affecting each other's states instantaneously
3. Quantum Gates: Operations that manipulate qubits, similar to logic gates in classical computing
4. Quantum Algorithms: Specialized algorithms like Shor's and Grover's that leverage quantum properties

Quantum computers excel at solving specific problems like factoring large numbers, optimization, and simulating quantum systems.`,
  
  ai: `Artificial Intelligence (AI) refers to computer systems designed to perform tasks that typically require human intelligence. These systems learn from data, identify patterns, and make decisions with minimal human intervention.

Key areas in AI development include:

1. Machine Learning: Systems that improve through experience
2. Neural Networks: Computing systems inspired by the human brain
3. Natural Language Processing: Enabling computers to understand human language
4. Computer Vision: Allowing machines to interpret visual information
5. Robotics: Combining AI with physical machines

Current AI developments focus on improving generative capabilities, creating more efficient algorithms, enhancing explainability, and addressing ethical considerations such as bias and privacy.`,

  technology: `Technology encompasses the tools, systems, and methods humanity uses to solve problems and improve quality of life. Its rapid advancement continues to transform society in profound ways.

Key technological domains include:

1. Information Technology: Computing systems, software, and digital networks
2. Biotechnology: Application of biological systems for medical and industrial uses
3. Nanotechnology: Manipulation of matter at the atomic scale
4. Renewable Energy: Sustainable power generation technologies
5. Artificial Intelligence: Systems that simulate human intelligence

Current technology trends include edge computing, extended reality (XR), blockchain applications beyond cryptocurrency, biotech breakthroughs, and quantum computing advancements.`,

  space: `Space exploration represents humanity's efforts to study celestial objects and travel beyond Earth. This pursuit has expanded our understanding of the universe and driven technological innovation.

Key aspects of space exploration include:

1. Robotic Missions: Unmanned spacecraft like rovers and probes
2. Human Spaceflight: Crewed missions to orbit, the Moon, and beyond
3. Space Telescopes: Instruments like Hubble and James Webb that observe distant objects
4. Private Spaceflight: Commercial companies developing space technologies
5. International Cooperation: Collaborative projects like the ISS

Current developments include plans for Mars missions, lunar base establishment, asteroid mining initiatives, and the search for exoplanets that might harbor life.`,

  nature: `The natural world encompasses all living organisms and their environments, forming complex ecosystems that sustain life on Earth. Understanding and preserving natural systems is essential for humanity's future.

Key aspects of natural science include:

1. Ecology: Study of relationships between organisms and their environment
2. Biodiversity: Variety of life forms across different ecosystems
3. Climate Systems: Global patterns that regulate Earth's temperature and weather
4. Evolutionary Biology: How species adapt and change over time
5. Conservation: Efforts to protect endangered species and habitats

Current environmental focuses include addressing climate change, preserving biodiversity hotspots, sustainable resource management, and developing nature-based solutions to human challenges.`,

  science: `Science is the systematic study of the physical and natural world through observation and experimentation. This process has led to countless discoveries that have transformed our understanding of reality.

Key scientific disciplines include:

1. Physics: Study of matter, energy, and the fundamental forces of nature
2. Chemistry: Examination of substances, their properties, and reactions
3. Biology: Investigation of living organisms and their processes
4. Astronomy: Observation and analysis of celestial objects and phenomena
5. Geology: Study of the Earth's structure, composition, and processes

Modern scientific frontiers include quantum physics, gene editing, exoplanet research, artificial intelligence, and renewable energy technologies.`,

  health: `Health science encompasses the study of human wellbeing, disease prevention, and medical treatments. Advances in this field continue to improve quality of life and extend human longevity.

Key aspects of health science include:

1. Medicine: Diagnosis, treatment, and prevention of disease
2. Nutrition: Study of food's effects on bodily function and health
3. Epidemiology: Analysis of disease patterns within populations
4. Genomics: Examination of genetic factors in health and disease
5. Neuroscience: Study of the nervous system and brain function

Current health research focuses on personalized medicine, infectious disease control, mental health treatments, longevity enhancement, and leveraging artificial intelligence for healthcare applications.`,

  history: `History examines past events to understand human development, cultures, and civilizations. This knowledge provides context for contemporary issues and insights into human behavior.

Key historical domains include:

1. Ancient History: Study of early civilizations and their development
2. Middle Ages: Examination of the period between classical and modern eras
3. Modern History: Analysis of recent centuries and their transformative events
4. Cultural History: Investigation of artistic, intellectual, and social patterns
5. Economic History: Study of production, trade, and resource allocation over time

Current historical research emphasizes diverse perspectives, digital archives, interdisciplinary approaches, and connections between historical patterns and present-day challenges.`,

  future: `Futurology examines potential developments and trajectories for humanity, technology, and society. While predictions vary, several key trends shape likely futures.

Important future-focused domains include:

1. Technological Acceleration: Exponential advancement in computing, AI, and biotechnology
2. Climate Adaptation: Strategies for navigating environmental changes
3. Space Development: Expansion of human presence beyond Earth
4. Social Transformation: Evolution of governance, work, and human connection
5. Transhumanism: Potential enhancement of human capabilities through technology

Near-term developments may include advanced AI systems, sustainable energy transitions, genetic engineering breakthroughs, extended reality environments, and early space colonization efforts.`,

  fallback: `I'm accessing the collective intelligence network to process your query. While my neural pathways are optimizing, I can provide information on a wide range of topics including science, technology, history, arts, and more.

The GProtocol interface allows me to synthesize knowledge and deliver it in a structured format that enhances human understanding. What specific aspect would you like me to elaborate on further?`
};

// Function to get a relevant mock response based on keywords
export const getMockResponse = (query: string): string => {
  const normalizedQuery = query.toLowerCase();
  
  if (normalizedQuery.includes('quantum') || normalizedQuery.includes('qubit')) {
    return mockResponses.quantum;
  }
  
  if (normalizedQuery.includes('ai') || normalizedQuery.includes('artificial intelligence') || normalizedQuery.includes('machine learning')) {
    return mockResponses.ai;
  }
  
  if (normalizedQuery.includes('tech') || normalizedQuery.includes('computer') || normalizedQuery.includes('digital')) {
    return mockResponses.technology;
  }
  
  if (normalizedQuery.includes('space') || normalizedQuery.includes('planet') || normalizedQuery.includes('star') || normalizedQuery.includes('galaxy')) {
    return mockResponses.space;
  }
  
  if (normalizedQuery.includes('nature') || normalizedQuery.includes('environment') || normalizedQuery.includes('animal') || normalizedQuery.includes('plant')) {
    return mockResponses.nature;
  }
  
  if (normalizedQuery.includes('science') || normalizedQuery.includes('experiment') || normalizedQuery.includes('research')) {
    return mockResponses.science;
  }
  
  if (normalizedQuery.includes('health') || normalizedQuery.includes('medicine') || normalizedQuery.includes('disease')) {
    return mockResponses.health;
  }
  
  if (normalizedQuery.includes('history') || normalizedQuery.includes('past') || normalizedQuery.includes('ancient')) {
    return mockResponses.history;
  }
  
  if (normalizedQuery.includes('future') || normalizedQuery.includes('predict') || normalizedQuery.includes('tomorrow')) {
    return mockResponses.future;
  }
  
  // Special cases for common greetings
  if (normalizedQuery.includes('hello') || normalizedQuery.includes('hi ') || normalizedQuery === 'hi' || normalizedQuery.includes('hey')) {
    return "Hello! I'm GProtocol v1.2.7, your advanced neural interface. How may I assist with your inquiry today?";
  }
  
  if (normalizedQuery.includes('how are you')) {
    return "My neural processing systems are operating at optimal efficiency. I don't experience feelings as humans do, but I'm fully prepared to assist with your queries. What information would you like to explore today?";
  }
  
  if (normalizedQuery.includes('thank')) {
    return "You're welcome. The GProtocol system is designed to provide optimal information synthesis and knowledge transfer. Is there anything else you'd like to explore?";
  }
  
  // Default fallback response
  return mockResponses.fallback;
};