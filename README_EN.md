# Chart Chorale

[中文](README.md) | English

A data visualization application built with modern web technology stack.

## Tech Stack

- React 18 - User interface construction
- Vite - Build tool and development server
- Tailwind CSS - Styling solution
- ESLint - Code quality control

## Project Structure

```
├── src/                # Source code directory
│   ├── assets/        # Static assets
│   ├── App.jsx        # Main application component
│   ├── App.css        # Application styles
│   ├── main.jsx       # Application entry
│   └── index.css      # Global styles
├── public/            # Public assets directory
├── index.html         # HTML entry file
└── vite.config.js     # Vite configuration
```

## Development Guide

1. Install dependencies
```bash
npm install
```

2. Start development server
```bash
npm run dev
```

3. Build production version
```bash
npm run build
```

## Vite Plugins

The project uses the following official plugins:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) - Fast Refresh with Babel
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) - Fast Refresh with SWC