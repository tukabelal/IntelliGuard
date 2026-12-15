# IntelliGuard - frontend

React 19 + Vite dashboard for the IntelliGuard API: sign in, browse the suspect
and officer records, upload a suspect, and match an uploaded photo or video
against the face vectors on file.

```bash
npm install
npm run dev      # http://localhost:5173, expects the API on 127.0.0.1:8000
```

`npm run build:demo` produces the static demo (sample data, no backend) that is
published to GitHub Pages. See the [project README](../README.md) for the whole
system: setup, environment variables and how the recognition works.
