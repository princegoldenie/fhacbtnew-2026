# FHA CBT 2026 — Vercel and Google Sheets setup

The repository now contains server-side admin authentication, protected result retrieval, a result-submission proxy, and the Google Apps Script backend source.

## 1. Configure Vercel environment variables

In Vercel, open the FHA CBT project → Settings → Environment Variables. Add these variables for **Production** (and Preview if you test preview deployments):

- `ADMIN_PASSWORD` = a strong private admin password
- `ADMIN_SESSION_SECRET` = a long random secret (at least 32 random bytes)
- `GOOGLE_APPS_SCRIPT_URL` = the deployed Google Apps Script Web App URL ending in `/exec`
- `GOOGLE_SHEETS_API_TOKEN` = a long random token

On Windows PowerShell, generate a random value with:

```powershell
[Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
```

Generate one value for `ADMIN_SESSION_SECRET` and a different value for `GOOGLE_SHEETS_API_TOKEN`. Do not put either secret in GitHub or frontend JavaScript.

After saving environment variables, redeploy the latest deployment so the serverless functions receive them.

## 2. Configure the Google Sheet

1. Open the Google spreadsheet that should store examination results.
2. Open **Extensions → Apps Script** from that spreadsheet.
3. Replace the contents of its Apps Script editor with the repository's `Code.gs` file.
4. In Apps Script, open **Project Settings → Script Properties → Add script property**.
5. Add these script properties:
   - `API_TOKEN` = exactly the same value as Vercel's `GOOGLE_SHEETS_API_TOKEN`.
   - `SPREADSHEET_ID` = the ID from the Google Sheets URL (the text between `/d/` and `/edit`).
   - `RESULTS_SHEET_NAME` = `Results` to create a dedicated results tab (recommended). Do not point this at an existing tab unless its first row uses the expected headers: Timestamp, Name, Class, Subject, Score, Total, Percentage, Status.
6. Save the project.
7. Choose **Deploy → New deployment → Web app**.
8. Set **Execute as** to your account and **Who has access** to **Anyone**. The token check in the script protects the data actions.
9. Deploy, authorize the requested spreadsheet access, and copy the Web App URL ending in `/exec`.
10. Put that URL in Vercel as `GOOGLE_APPS_SCRIPT_URL`, then redeploy Vercel.

If you already have a deployed Apps Script, update its code and create a **new deployment version**. Do not assume the old deployment automatically uses the new code.

## 3. Admin access

The home page now has a **Staff / Admin** link. The password is checked by a Vercel server function, not by public JavaScript. After successful login, the browser receives an HttpOnly session cookie. The dashboard retrieves results from the Google Sheet through a protected server endpoint.

## 4. Result submission

Student result submissions now go through `/api/submit-result`. The Google Sheets token stays on the server and is not sent to student browsers. The Apps Script backend checks that token before writing a row.

## 5. Important security note

Use a strong password rather than a short, guessable one. The password is not exposed in website source when configured as a Vercel environment variable. Anyone who can access the Vercel project settings can also change the environment variables.


## 6. Examination resume authorisation

The exam asks for staff approval before resuming an active objective or theory page after it has been closed or navigated away from. Add this Vercel Production environment variable:

- `EXAM_OVERRIDE_PASSWORD` = `malpr`

The password is checked by the server-side `/api/exam-override` function and is not written into public browser JavaScript. Redeploy after adding it. The original objective/theory deadline and saved objective answers are preserved. Browser Back navigation to a submitted or ended section is redirected to the current exam phase.


For the staff resume password, the current value is `malpr`. If you change it, update the Vercel environment variable and redeploy. The resume form requests that browsers do not autofill or save the password, but Chrome may ignore these hints; browser-level password saving cannot be disabled reliably by a website.
