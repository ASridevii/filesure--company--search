# FileSure — Indian Company Search Platform

A responsive corporate company search platform built with React, Vite, Tailwind CSS, PapaParse, and Fuse.js as an internship take-home assignment for [FileSure](https://filesure.in).

## Features

- **CSV Loading & Validation:** Loads and validates 600 fictional Indian company records from `public/companies.csv` using PapaParse, reporting missing optional fields (`old_name`) without dropping records.
- **Tiered Search & Fuzzy Matching:** Searches across registered company name (`name`), previous name (`old_name`), and CIN (`company_number`) with exact matches prioritized first (CIN → name → previous name), followed by Fuse.js partial and typo-tolerant fuzzy matches.
- **State & Status Filtering:** Dynamic dropdown filters populated directly from the CSV dataset (`State` and `Company Status`) that combine cleanly with active search queries.
- **Clear Controls & Auto-Scroll:** Independent **Clear Filters** (preserves search) and **Clear search** (preserves filters) actions, plus smooth auto-scrolling to search results below the sticky header.
- **CSV Export:** Exports the exact currently matching records (`filesure-companies.csv`) with original column order, RFC-4180 escaping, and UTF-8 BOM encoding for Excel compatibility. When no search or filter is active, exports all 600 records.
- **Responsive Design:** Structured corporate table on desktop/tablet and stacked company cards with a collapsible navigation menu on mobile.

## Tech Stack

- **React 19** + **Vite 8** (JavaScript)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **PapaParse** (CSV parsing & export)
- **Fuse.js** (weighted fuzzy search)

## Project Structure

```text
├── public/
│   ├── companies.csv         # Original 600-record dataset (unmodified)
│   └── favicon.svg           # FileSure SVG icon
├── src/
│   ├── components/           # Header, SearchHero, FilterBar, CompanyTable, StatusBadge, Footer
│   ├── hooks/                # useCompanies, useCompanySearch, useCompanyFilters
│   ├── pages/                # CompanySearchPage
│   ├── utils/                # csvLoader, validateCompanies, companySearch, companyFilters, csvExport, formatters
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Local Development

```bash
npm install
npm run dev
```

Open the URL printed in your terminal (typically `http://localhost:5173`).

## Production Build

```bash
npm run build
npm run preview
```

The production bundle is generated in `dist/` and includes `companies.csv` served cleanly via `import.meta.env.BASE_URL`.

## Deployment (Vercel)

This project is ready for Vercel with zero extra configuration:
1. Push the repository to GitHub (excluding `node_modules` and `dist`, keeping `public/companies.csv`).
2. Import the repository in Vercel.
3. Vercel auto-detects **Vite** (`Build Command: npm run build`, `Output Directory: dist`).

## Dataset Note

`public/companies.csv` contains 600 fictional Indian company records with the columns:
`company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, `paid_up_capital_inr`.
