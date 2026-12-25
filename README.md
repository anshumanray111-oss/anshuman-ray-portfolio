# Anshuman Ray — Portfolio

[View the live portfolio](https://anshumanray111-oss.github.io/anshuman-ray-portfolio/)

A cinematic portfolio for my work as an **Independent Developer & Data Analyst**. It presents my Python development, data analytics, and automation work alongside my experience, skills, certifications, and contact details. **My Universe** is a separate creative experience.

## Screenshots

These captures show the actual portfolio. Visit the live site to see the opening animation and interactions.

**Homepage**

![Desktop homepage with Anshuman Ray's portrait, professional headline, and navigation](docs/screenshots/home-desktop.png)

**Comic opening and monitor**

![Comic opening with headphones and a glowing monitor](docs/screenshots/monitor-intro.jpg)

**Inside the ANSHVISION letters**

![Partial NSH and VIS lettering showing projects and intro artwork inside the metallic letter surfaces](docs/screenshots/letter-artwork-detail.jpg)

**Let's Work Together**

![Hire Me contact panel with Fiverr, email, and LinkedIn options](docs/screenshots/contact-panel.png)

## Explore

- [Selected projects](https://anshumanray111-oss.github.io/anshuman-ray-portfolio/projects/), including the [live OpenAWS Study Hub](https://anshumanray111-oss.github.io/aws-cloud-devops-learning-platform/Study-Hub.html)
- [About](https://anshumanray111-oss.github.io/anshuman-ray-portfolio/about/) · [Skills](https://anshumanray111-oss.github.io/anshuman-ray-portfolio/skills/) · [Experience](https://anshumanray111-oss.github.io/anshuman-ray-portfolio/experience/) · [Contact](https://anshumanray111-oss.github.io/anshuman-ray-portfolio/contact/)
- [My Universe](https://anshumanray111-oss.github.io/anshuman-ray-portfolio/my-universe/)

The homepage includes a skippable cinematic introduction, a résumé download, and a contact panel. Reduced-motion preferences skip the introduction. My Universe includes original reflections; character artwork and verified dialogue are still in development.

## Run locally

Use a current Node.js release. The publishing workflow uses Node.js 24.

```bash
npm ci
npm run dev
```

Open the local address printed by Vite. To make a production build, run `npm run build`.

## Built with

React, TypeScript, Vite, Three.js, React Three Fiber, and React Router. The production build also prerenders the portfolio routes.

## Publishing

GitHub Actions builds and publishes this repository to GitHub Pages when changes are pushed to `main`. The deployment workflow is in [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml). No API keys are needed to run the site locally.
