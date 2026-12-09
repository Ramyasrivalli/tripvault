# TripVault

TripVault is an Angular app for planning trips and keeping itinerary details and travel documents together.

## Technologies

- Angular 20 (`^20.0.0`)
- TypeScript 5.8
- RxJS 7.8
- Browser LocalStorage for trip and document data

## Features

- Create, edit, search, and delete trips
- City and airport-code autocomplete for trip origins and destinations
- Calendar date selection with future-date and trip-date validation
- Dashboard counts and trip filters for all, upcoming, and completed trips
- Trip itinerary pages with PDF uploads and booking detail review

## Project structure

```text
src/
  app/
    pages/       Dashboard, trips, trip form, itinerary, and review pages
    app.routes.ts
    models.ts
    trip.service.ts
  styles.css
```

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200). To create a production build:

```bash
npm run build
```
