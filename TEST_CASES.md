# Health AI Test Cases

## Scope

These test cases cover the main frontend flows in the app:

- Landing page and navigation
- Report upload and extraction
- Clinical verification and risk analysis
- Results and dashboard rendering
- PDF report download
- AI chat
- Contact form
- Profile and persisted session state
- Backend and third-party integration failures

## Environment Setup

Before testing:

1. Ensure `.env.local` contains the correct `NEXT_PUBLIC_API_URL`.
2. Restart the Next.js frontend after changing `.env.local`.
3. Ensure the backend is reachable at the configured URL.
4. If testing uploads, make sure Cloudinary keys are configured.
5. If testing chat, make sure `GEMINI_API_KEY` is configured.
6. If testing contact, make sure `EMAIL_USER` and `EMAIL_PASS` are configured.

## Core Test Data

Use these sample values where needed:

- Name: `John Doe`
- Age: `45`
- Gender: `Male`
- Glucose: `142`
- Weight: `78`
- Height: `172`
- Systolic BP: `148`
- Diastolic BP: `94`
- Sleep: `6`
- Stress: `7`
- Physical activity: `Low`
- Salt intake: `High`
- Smoker: `true`

## Test Cases

### TC-01 Landing page loads successfully

- Precondition: Frontend server is running.
- Steps:
1. Open `/`.
2. Observe the hero section and CTA buttons.
- Expected result:
1. Home page loads without console or visible runtime errors.
2. `Upload Patient Report` and `Continue Verification` buttons are visible.

### TC-02 Navigate from home to upload

- Precondition: Home page is open.
- Steps:
1. Click `Upload Patient Report`.
- Expected result:
1. User is routed to `/upload`.
2. Upload UI is visible with file picker and `Analyze Report` button.

### TC-03 Upload button stays disabled with no file selected

- Precondition: Upload page is open.
- Steps:
1. Do not choose a file.
2. Observe the main action button.
- Expected result:
1. `Analyze Report` button remains disabled.

### TC-04 Upload valid PDF report

- Precondition: Upload page is open and backend is available.
- Steps:
1. Select a valid `.pdf` medical report.
2. Click `Analyze Report`.
- Expected result:
1. Loading state appears.
2. Cloudinary upload is attempted.
3. Backend extraction request is sent to `${NEXT_PUBLIC_API_URL}/extract-report`.
4. On success, user is redirected to `/verify`.
5. Extracted patient data is shown on the verify page.

### TC-05 Upload valid image report

- Precondition: Upload page is open and backend is available.
- Steps:
1. Select a valid `.jpg`, `.jpeg`, or `.png` report image.
2. Click `Analyze Report`.
- Expected result:
1. Loading state appears.
2. Backend extraction request is sent to `${NEXT_PUBLIC_API_URL}/extract-image-report`.
3. On success, user is redirected to `/verify`.

### TC-06 Reject unsupported file type

- Precondition: Upload page is open.
- Steps:
1. Force-select or drag an unsupported file type such as `.txt`.
2. Click `Analyze Report`.
- Expected result:
1. Error message appears: unsupported format.
2. No redirect occurs.

### TC-07 Cloudinary failure does not block extraction

- Precondition: Upload page is open, backend works, Cloudinary is misconfigured or unavailable.
- Steps:
1. Upload a valid PDF or image.
2. Click `Analyze Report`.
- Expected result:
1. Cloudinary upload may fail silently with warning behavior.
2. Extraction still proceeds.
3. User is redirected to `/verify` if backend extraction succeeds.

### TC-08 Backend extraction failure shows user-facing error

- Precondition: Upload page is open and backend is down or URL is incorrect.
- Steps:
1. Upload a valid PDF.
2. Click `Analyze Report`.
- Expected result:
1. Upload flow stops on the same page.
2. Error banner is displayed.
3. No redirect to `/verify`.

### TC-09 Verify page displays extracted values

- Precondition: User reached `/verify` after successful extraction.
- Steps:
1. View the extracted data card.
- Expected result:
1. Name, glucose, age, and gender are shown.
2. Missing values appear as `N/A`.

### TC-10 Verify page blocks analysis when required vitals are missing

- Precondition: Verify page is open.
- Steps:
1. Leave one or more of `weight`, `height`, `systolic BP`, `diastolic BP` blank.
2. Click `Analyze Risk`.
- Expected result:
1. Validation error is shown.
2. API call to analyze is not made.

### TC-11 Submit valid clinical inputs and analyze risk

- Precondition: Verify page is open and backend is available.
- Steps:
1. Fill in all required vitals.
2. Optionally set lifestyle and family history fields.
3. Click `Analyze Risk`.
- Expected result:
1. Loading state appears.
2. Request is sent to `${NEXT_PUBLIC_API_URL}/analyze`.
3. Result is stored in Zustand state.
4. User is redirected to `/results`.

### TC-12 Analyze request handles backend error

- Precondition: Verify page is open and backend analyze endpoint is failing.
- Steps:
1. Fill in valid values.
2. Click `Analyze Risk`.
- Expected result:
1. Error message is displayed.
2. User remains on `/verify`.
3. No redirect to `/results`.

### TC-13 Results page renders summary metrics

- Precondition: A successful analysis result exists in session storage.
- Steps:
1. Open `/results`.
- Expected result:
1. BMI, blood pressure status, diabetes risk, and stroke risk are displayed.
2. AI recommendation text is visible.

### TC-14 Results page handles missing analysis state

- Precondition: Clear local storage or open `/results` directly in a fresh session.
- Steps:
1. Navigate to `/results`.
- Expected result:
1. Page shows loading or incomplete-state behavior.
2. No hard crash occurs.
3. This case should be reviewed for UX because redirect is currently commented out.

### TC-15 Dashboard home page renders risk cards after analysis

- Precondition: Analysis result exists in persisted store.
- Steps:
1. Open `/`.
- Expected result:
1. Home page changes from marketing hero to dashboard view.
2. Diabetes, stroke, and hypertension cards are shown.
3. Snapshot metrics and AI summary appear.

### TC-16 Overall risk reflects highest disease risk

- Precondition: Analysis result is available.
- Steps:
1. Use backend data with one `High`, one `Moderate`, and one `Low` condition.
2. Open `/`.
- Expected result:
1. Overall risk badge displays `High`.

### TC-17 Download report from results page

- Precondition: Results page is open and backend report generation works.
- Steps:
1. Click `Download Report`.
- Expected result:
1. Request is sent to `${NEXT_PUBLIC_API_URL}/generate-report`.
2. A new tab opens with the returned `download_path`.
3. PDF or generated file begins downloading or opens successfully.

### TC-18 Download report from home dashboard

- Precondition: Home dashboard is visible after analysis.
- Steps:
1. Click `Download Report`.
- Expected result:
1. Report generation works from the dashboard path too.
2. User sees loading text while generation is in progress.

### TC-19 Report download failure shows error

- Precondition: Results page or dashboard is open and backend report endpoint fails.
- Steps:
1. Click `Download Report`.
- Expected result:
1. Download loading state ends.
2. User sees `Failed to generate the PDF report.`

### TC-20 Chat page opens from results

- Precondition: Results page is open.
- Steps:
1. Click `Chat with AI`.
- Expected result:
1. User is routed to `/chat`.
2. Initial assistant greeting is visible.

### TC-21 Chat sends message successfully with context

- Precondition: Chat page is open, `GEMINI_API_KEY` is configured, and an analysis result exists.
- Steps:
1. Enter a question such as `What is my biggest health risk?`
2. Submit the message.
- Expected result:
1. User message appears in chat.
2. Loading indicator is shown.
3. Assistant reply is returned from `/api/chat`.
4. Prior analysis context is included in the request body.

### TC-22 Chat prevents empty submission

- Precondition: Chat page is open.
- Steps:
1. Leave the input empty or enter only spaces.
2. Attempt to send.
- Expected result:
1. No request is sent.
2. No blank message is added to chat history.

### TC-23 Chat handles missing Gemini configuration

- Precondition: `GEMINI_API_KEY` is missing.
- Steps:
1. Open `/chat`.
2. Send a message.
- Expected result:
1. Chat route returns an error.
2. UI shows fallback assistant error text instead of crashing.

### TC-24 Contact form submits successfully

- Precondition: Email env vars are configured.
- Steps:
1. Open `/contact`.
2. Fill required fields: name, email, message.
3. Optionally set department and subject.
4. Click `Send message`.
- Expected result:
1. Loading state appears.
2. Success state is shown after submission.
3. Form resets.

### TC-25 Contact form blocks missing required fields

- Precondition: Contact page is open.
- Steps:
1. Leave `name`, `email`, or `message` empty.
2. Submit the form.
- Expected result:
1. Browser required-field validation or API validation prevents successful submission.

### TC-26 Contact form handles mail configuration failure

- Precondition: `EMAIL_USER` or `EMAIL_PASS` is missing.
- Steps:
1. Submit a valid contact form.
- Expected result:
1. User sees an error message indicating email configuration is incomplete.
2. Page remains usable for retry.

### TC-27 Profile page requires signed-in user

- Precondition: User is signed out.
- Steps:
1. Open `/profile`.
- Expected result:
1. Message indicates the user must sign in.
2. Page does not crash.

### TC-28 Profile photo upload succeeds through Cloudinary

- Precondition: User is signed in and Cloudinary is configured.
- Steps:
1. Open `/profile`.
2. Upload an image file as profile photo.
- Expected result:
1. Loading spinner appears on the camera button.
2. Uploaded photo is displayed.
3. Firebase profile is updated when possible.

### TC-29 Profile photo falls back to local storage on cloud failure

- Precondition: User is signed in and Cloudinary is failing.
- Steps:
1. Upload a profile image.
- Expected result:
1. Photo is still shown using local data URL fallback.
2. User sees a warning message that cloud upload failed.

### TC-30 Theme toggle persists correctly

- Precondition: Signed-in user is on `/profile`.
- Steps:
1. Toggle dark mode.
2. Refresh the page.
- Expected result:
1. Theme remains in the selected state after refresh.

### TC-31 Latest report link behavior in profile

- Precondition: A document URL exists in stored session state.
- Steps:
1. Open `/profile`.
2. Click `Download latest report`.
- Expected result:
1. Link opens the latest stored document URL in a new tab.

### TC-32 Session persistence across refresh

- Precondition: Upload and analysis have already completed.
- Steps:
1. Refresh the browser on `/`, `/verify`, or `/results`.
- Expected result:
1. Persisted Zustand data remains available.
2. Extracted data and analysis result survive refresh.

### TC-33 New backend URL is actually being used

- Precondition: `.env.local` was updated with a new `NEXT_PUBLIC_API_URL`.
- Steps:
1. Restart the frontend server.
2. Open the app and trigger upload, analyze, and report download.
3. Inspect browser network requests.
- Expected result:
1. Requests go to the new backend URL, not the previous one.
2. No stale `.next` value is used after restart.

### TC-34 App behavior when backend health is unavailable

- Precondition: Backend URL is invalid or backend is stopped.
- Steps:
1. Attempt upload extraction.
2. Attempt analysis.
3. Attempt report generation.
- Expected result:
1. Each affected flow shows a user-facing error.
2. UI stays responsive and does not white-screen.

### TC-35 Mobile responsiveness smoke test

- Precondition: Frontend is running.
- Steps:
1. Test `/`, `/upload`, `/verify`, `/results`, `/chat`, `/contact`, and `/profile` in a mobile viewport.
- Expected result:
1. No key content is clipped horizontally.
2. Inputs and buttons remain accessible.
3. Chat input and submit button remain usable.

## Recommended Regression Set

Run these after any backend URL or API integration change:

1. TC-04 Upload valid PDF report
2. TC-05 Upload valid image report
3. TC-11 Submit valid clinical inputs and analyze risk
4. TC-13 Results page renders summary metrics
5. TC-17 Download report from results page
6. TC-21 Chat sends message successfully with context
7. TC-33 New backend URL is actually being used
8. TC-34 App behavior when backend health is unavailable

## Notes

- The app relies heavily on persisted Zustand state, so test both fresh-session and returning-session behavior.
- `/verify` and `/results` currently do not enforce redirects when state is missing, which is worth tracking as a UX gap.
- Because `NEXT_PUBLIC_API_URL` is compiled into the frontend runtime, always restart the Next.js app after editing `.env.local`.
