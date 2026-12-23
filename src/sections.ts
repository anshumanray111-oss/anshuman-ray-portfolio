export interface Section {
  name: string
  path: string
  object: 'prism' | 'atlas' | 'lattice' | 'orbital' | 'rings' | 'crystal' | 'beacon'
  description: string
}

export const sections: Section[] = [
  { name: 'About Me', path: '/about', object: 'prism', description: 'Background, interests, and professional direction.' },
  { name: 'Education', path: '/education', object: 'atlas', description: 'Academic milestones and areas of study.' },
  { name: 'Skills', path: '/skills', object: 'lattice', description: 'Tools, technologies, and working methods.' },
  { name: 'Projects', path: '/projects', object: 'orbital', description: 'Selected work and the decisions behind it.' },
  { name: 'Experience', path: '/experience', object: 'rings', description: 'Roles, responsibilities, and contributions.' },
  { name: 'Certifications', path: '/certifications', object: 'crystal', description: 'Credentials and professional training.' },
  { name: 'Contact', path: '/contact', object: 'beacon', description: 'Ways to get in touch.' },
]
