# Continha

Offline collaborative financial coordination system for small groups. Desktop app built with Tauri v2, React, and Rust.

## Stack

| Layer | Technology |
|-------|-----------|
| Desktop Shell | Tauri 2 |
| Frontend | React 18 + Vite 6 |
| Styling | Tailwind CSS 3 + shadcn/ui |
| State | Zustand 5 |
| Forms | React Hook Form + Zod |
| Backend | Rust 2021 |
| Database | SQLite (`.planner` files via rusqlite) |

## Features

- Multi-user planners with invitation flow
- Transaction CRUD with categorization
- Financial dashboard with charts and reports
- Goals (sinking funds) system
- Export to CSV/PDF
- 100% offline — no server dependency
- Liquid Glass design system (dark + glassmorphism)

## Getting Started

```bash
npm install
npm run tauri dev
```

## Documentation

See [docs/README.md](docs/README.md) for the full documentation index.

## License

MIT
