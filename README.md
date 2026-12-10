# PI PRODUCTIONS Full-Stack Website

**Your Moments, Our Masterpiece.**

Full-stack web application for **PI PRODUCTIONS** (including **CINE ISHANT** cinematography and **PRNX** photography divisions), built with Next.js 14 App Router, TypeScript, Tailwind CSS, PostgreSQL, Prisma, NextAuth, and Vercel Blob.

## Features

- **Public Website (`/`)**: Cinematic hero slideshow, About section, database-driven Services, filterable Portfolio with lightbox & YouTube/Vimeo playback (`Placeholder media` badge until unticked), CINE ISHANT & PRNX divisions, Why Choose Us, India service area, Booking form (persists to PostgreSQL + opens WhatsApp).
- **Owner Dashboard (`/admin`)**: Overview stats, Bookings status management & one-tap WhatsApp, Clients & per-client Galleries/Payments management, Portfolio CRUD, Services CRUD, Site Settings (hero/brand images & social URLs).
- **Client Portal (`/portal`)**: Role-isolated client access to delivered photo galleries, embedded videos, and payment summaries.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Fill in `DATABASE_URL`, `NEXTAUTH_SECRET`, `BLOB_READ_WRITE_TOKEN`, `OWNER_EMAIL`, and `OWNER_PASSWORD`.
3. Push schema & seed database:
   ```bash
   npm run db:push
   npm run db:seed
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```
