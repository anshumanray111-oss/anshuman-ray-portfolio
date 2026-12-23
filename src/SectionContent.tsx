import type { Section } from './sections'
import styles from './layout.module.css'
import { asset } from './asset'

const github = 'https://github.com/anshumanray111-oss'

const skillGroups = [
  { title: 'Programming and Data Analysis', skills: ['Python', 'SQL', 'Pandas', 'NumPy', 'Matplotlib'] },
  { title: 'Data Visualization and Reporting', skills: ['Microsoft Power BI', 'Microsoft Excel', 'Data Analysis', 'Data Visualization', 'Dashboard Development'] },
  { title: 'Development and Tools', skills: ['Jupyter Notebook', 'Git and GitHub', 'VS Code'] },
  { title: 'Currently Exploring', skills: ['Artificial Intelligence', 'Machine Learning', 'Generative AI', 'Data Engineering', 'AWS Cloud', 'DevOps'] },
]

export function SectionContent({ section }: { section: Section }) {
  const content = {
    prism: <>
      <div className={styles.identityVisual} aria-label="Portrait placeholder"><span>AR<span>↗</span></span><small>ANSHUMAN RAY / INDEPENDENT</small></div>
      <h2>Anshuman Ray</h2>
      <p>Independent Developer &amp; Data Analyst</p>
      <p>I build practical digital solutions with Python, data analytics and automation. My work brings together data preparation, analysis, dashboards and web development. I work independently and welcome freelance projects and professional opportunities. Explore my work, experience and technical background below.</p>
    </>,
    atlas: <>
      <div className={styles.timeline}><strong>2026</strong><span>GRADUATION · COMPUTER SCIENCE &amp; ENGINEERING</span></div>
      <h2>Bachelor of Technology (B.Tech)</h2>
      <p>Computer Science and Engineering (CSE)</p>
      <p>GIET Baniatangi · Class of 2026</p>
    </>,
    lattice: <>{skillGroups.map(group => <section className={styles.contentSection} key={group.title}>
      <h2>{group.title}</h2>
      <ul className={styles.skills}>{group.skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
    </section>)}</>,
    orbital: <>
      <article className={styles.contentSection}>
        <h2>Bengaluru Road Safety Intelligence</h2>
        <a href={asset('media/road-safety.png')} target="_blank" rel="noreferrer"><img className={styles.projectImage} src={asset('media/road-safety.png')} width="1302" height="727" alt="Actual Bengaluru Road Safety Overview Power BI report showing annual accident cases and zone comparisons." loading="lazy"/></a>
        <p className={styles.imageCaption}>POWER BI / ROAD SAFETY OVERVIEW · Open image to inspect the report.</p>
        <p>A data analytics project examining accident cases, fatalities, injuries and geographic patterns across Bengaluru police zones and stations from 2018 to 2022, supporting road safety awareness and urban mobility decisions.</p>
        <p>The analysis includes Python data exploration, SQL comparisons by year, zone and station, an Excel workbook, and a two-page Power BI report covering Road Safety Overview and Fatality Analysis.</p>
        <p>Built with Python, Jupyter Notebook, SQL, SQLite, Microsoft Excel and Power BI.</p>
        <a href={github + '/bengaluru-road-safety-intelligence'}>View Road Safety repository ↗</a>
      </article>
      <article className={styles.contentSection}>
        <h2>OpenAWS Study Hub</h2>
        <a href={asset('media/openaws.png')} target="_blank" rel="noreferrer"><img className={styles.projectImage} src={asset('media/openaws.png')} width="1440" height="900" alt="Actual OpenAWS Study Hub landing page and learning roadmap introduction." loading="lazy"/></a>
        <p className={styles.imageCaption}>OPENAWS / DESKTOP LANDING PAGE</p>
        <p>An AWS and DevOps learning platform that brings a structured roadmap, daily curriculum, study resources and progress tracking together.</p>
        <p>Developed and deployed the learning platform, organized its learning content, and worked on project documentation and automated testing. The platform includes quizzes, personal notes, browser-based progress storage, and JSON backup and restore.</p>
        <p>The primary application uses HTML, CSS and JavaScript, with JSON and Markdown course data and Python build and validation utilities.</p>
        <a href={github + '/aws-cloud-devops-learning-platform'}>View OpenAWS repository ↗</a>
        <p><a href="https://anshumanray111-oss.github.io/aws-cloud-devops-learning-platform/">Open the live Study Hub ↗</a></p>
      </article>
      <article className={styles.contentSection}>
        <h2>AI Image Enhancer</h2>
        <a href={asset('media/image-enhancer.png')} target="_blank" rel="noreferrer"><img className={styles.projectImage} src={asset('media/image-enhancer.png')} width="1885" height="905" alt="Actual AI Image Enhancer interface with upload area, upscale options and enhancement control." loading="lazy"/></a>
        <p className={styles.imageCaption}>IMAGE ENHANCER / UPLOAD &amp; CONFIGURATION</p>
        <p>A browser application for uploading, upscaling and comparing images, maintained in a public GitHub repository.</p>
        <p>The implementation integrates the Picsart Upscale API and provides an offline HTML5 Canvas fallback, a before-and-after comparison slider, and PNG downloads.</p>
        <p>Built with HTML, CSS, JavaScript, HTML5 Canvas and the Picsart API.</p>
        <a href={github + '/AI-IMAGE-ENHANCER-PROJECT'}>View AI Image Enhancer repository ↗</a>
      </article>
    </>,
    rings: <>
      <div className={styles.timeline}><strong>March — October</strong><span>2026 / PAARSH INFOTECH PVT. LTD</span></div>
      <h2>Data Analyst Intern</h2>
      <p>PAARSH Infotech Pvt. Ltd</p>
      <p><time dateTime="2026-03">March 2026</time> – <time dateTime="2026-10">October 2026</time></p>
      <ul>
        <li>Cleaned and preprocessed datasets for analysis.</li>
        <li>Performed exploratory data analysis and manipulated data using Python, Pandas and NumPy in Jupyter Notebook.</li>
        <li>Wrote SQL queries to extract and analyze data.</li>
        <li>Organized and analyzed data using Microsoft Excel.</li>
        <li>Worked on data visualizations, dashboards and reporting using Power BI.</li>
      </ul>
    </>,
    crystal: <>
      <article className={styles.contentSection}>
        <h2>LIT Certified for Training on Core Java</h2>
        <div className={styles.certificateArt}><img src={asset('media/core-java.jpeg')} width="951" height="1280" alt="Original LIT certificate awarded to Anshuman Ray for Training on Core Java, dated 30 July 2025." loading="lazy"/></div>
        <p>Lakshya Institute of Technology (LIT), Bhubaneswar</p>
        <p>Certificate issued <time dateTime="2025-07-30">30 July 2025</time></p>
      </article>
      <article className={styles.contentSection}>
        <h2>The Ultimate Job Ready Data Science Course</h2>
        <p>CodeWithHarry</p>
        <p>Online course taught by Harry</p>
        <p>Completion date printed on certificate — 08/10/2025</p>
        <p className={styles.credentialId}>Certificate ID — CWH-THE-ULTIMATE-JOB-READY-DATA-SCIENCE-COURSE-L6ZGDRYC</p>
        <p className={styles.imageCaption}>Certificate artwork pending.</p>
      </article>
    </>,
    beacon: <><div className={styles.contactVisual}>Let's start<br/>a conversation<span aria-hidden="true"> ↗</span></div><ul>
      <li><a href="mailto:jibanray404@gmail.com">Email Anshuman Ray</a></li>
      <li><a href="https://www.linkedin.com/in/anshuman-ray-24a3b2254">Connect with Anshuman Ray on LinkedIn ↗</a></li>
      <li><a href={github}>Find Anshuman Ray on GitHub ↗</a></li>
    </ul></>,
  }
  return <div className={styles.content}>{content[section.object]}</div>
}

