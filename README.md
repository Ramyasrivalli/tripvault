# TripVault

Desktop-first Angular frontend for organizing trips, travel documents and itinerary details.

## Run locally

1. Extract this ZIP.
2. Open the extracted `tripvault-angular` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

```bash
npm install
npm start
```

5. Open `http://localhost:4200` if it does not open automatically.

## Included

- Home dashboard and My Trips pages
- Create, edit, delete and search trips
- Trip-specific document list
- PDF upload validation (PDF only, 10 MB maximum)
- PDF preview using the browser PDF viewer
- Booking detail review form
- LocalStorage demo persistence
- Angular Router navigation

## Notes

- This is frontend-only. No backend, database, account login or cloud sync is included.
- Uploaded PDFs and trip data are stored in browser LocalStorage for this demo. Avoid uploading sensitive travel documents to a shared/public computer.
- Booking details are entered manually. OCR / AI extraction for scanned PDFs is not implemented.
- The UI is desktop-first and is not a finished mobile layout.
