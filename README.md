# LendSwift Loan Application

A production-grade, 8+ step multi-step loan application form featuring secure client-side encryption, auto-save persistence, image compression, and full WCAG 2.1 AA accessibility compliance.

## Features
- **AES-256-GCM Encryption**: Auto-saves form progress to LocalStorage securely using Web Crypto API.
- **Accessibility**: Meets WCAG 2.1 AA (aria tags, focus indicators, keyboard-only tab flows, focus step managers).
- **Security Blocker**: Canvas blur overlay on focus loss.
- **Image Compression**: Direct client-side canvas resizing under 2MB.

## Setup Instructions
```bash
npm install
npm run dev
```

## Architecture Decisions
- Used Wizard Component Pattern with Step Registry.
- Leveraged native Web Crypto API over third-party dependencies to minimize bundle size.

## Accessibility
- Achieved WCAG 2.1 AA with semantic labels and focus transition hooks.

## Tested Viewports
- Mobile: 320px (JioPhone), 375px, 414px
- Desktop: 1024px, 1440px, 1920px


## Deployment URL
- Live: https://lendswift-nbfc.vercel.app
