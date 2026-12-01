# LendLoop

## Maps and product photos

New listings require at least one owner-uploaded JPEG, PNG, or WebP photo, with up to three photos allowed. Photos must be at least 1024 × 768 pixels (either orientation), no larger than 10 MB before compression, and are compressed to WebP at a maximum 1280-pixel dimension and 1 MB per image before parallel upload to Firebase Storage. The publish button shows combined upload progress. Product image uploads require Firebase Storage to be enabled.

Meetup locations and map pins are optional while location services are unavailable, so owners can publish without confirming a location. When Maps is available, the map starts in Chennai and owners can choose a pin manually; the app does not request or track device location. Existing listings without saved coordinates are mapped from their meetup address. Configure a Google Maps JavaScript API key as `VITE_GOOGLE_MAPS_API_KEY` in Vercel and in a local `.env.local` file (copy `.env.example`). Enable the Maps JavaScript API, Geocoding API, and billing for the Google Cloud project, then restrict the key to the app's HTTP referrers and those APIs. The browser key is public; do not use an unrestricted key.

Deploy the Firestore and Storage rules after updating Firebase:

```powershell
firebase deploy --only firestore:rules,storage
```
