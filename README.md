# PAUSE

PAUSE helps people inspect suspicious messages, links, and screenshots. Analysis requests go from the browser to a Netlify Function, which calls the Gemini API through Google's official `@google/genai` SDK. The browser never receives the API key.

The Link Inspector uses a separate deterministic Netlify Function at `/api/inspect-url`. It parses URL text only: it never requests the submitted destination, follows redirects, loads a page, or calls a reputation service. Its result is labelled preliminary analysis and cannot establish that a site is safe. Gemini analysis runs at `/api/analyse`.

The Learn simulator uses static examples and makes no AI requests. Family SOS prepares a short warning for the person to review; it sends nothing unless they choose a share option. The original message is excluded unless the person opts in.

## Local setup

1. Install Node.js 22 or newer and npm.
2. Install project dependencies:

   ```sh
   npm install
   ```

3. Create `.env` from `.env.example`, then set `GEMINI_API_KEY` to your Gemini API key. `GEMINI_MODEL` defaults to `gemini-3.8-flash`; change it if you want to use a different compatible Gemini model. Keep `.env` local; `.gitignore` excludes it. Neither variable uses a `VITE_` prefix.
4. Link this folder to your Netlify site if it is not linked already, then start the frontend and functions together:

   ```sh
   npx netlify-cli link
   npx netlify-cli dev
   ```

Netlify Dev runs the app at the local URL printed by the CLI, usually `http://localhost:8888`. It loads local environment values for function execution. `npm run dev` starts only Vite and does not serve the Netlify Function.

## Netlify environment setup

### Deploy steps

1. Open the PAUSE project in Netlify and go to **Project configuration → Environment variables**.
2. Add `GEMINI_API_KEY`; paste the AI Studio key into the value field, mark it Secret, and enable the **Functions** scope. Never add it as a `VITE_` variable.
3. Add `GEMINI_MODEL` with value `gemini-3.8-flash` and **Functions** scope. Use a model available to your AI Studio key that supports image input and JSON output if you change it.
4. Enable the contexts you intend to use (Production and, if needed, Deploy Previews and branch deploys). Save the variables.
5. Deploy from the connected Git project, or link the local folder with `npx netlify-cli link` and run `npx netlify-cli deploy --prod`.
6. Confirm the deploy succeeds and visit `/scan` and `/link-inspector`. Changing environment variables requires a new deploy before functions receive the updated values.

Netlify uses `npm run build`, publishes `dist`, and discovers functions under `netlify/functions` from `netlify.toml`. The SPA rewrite sends client routes to `/index.html`; API paths `/api/analyse` and `/api/inspect-url` are handled by functions. Keep the project private unless you choose to make it public.

Gemini's free tier is available for this model, with usage limits; the provider's pricing page says free-tier content may be used to improve its products, while paid-tier content is not. For real user messages that may contain personal or financial details, review Google's current terms and use the paid tier if that data handling is not acceptable.

## Real scam-scenario checks

With `netlify dev` running and a valid `GEMINI_API_KEY` available to the function, run:

```sh
npm run scenarios
```

The runner sends the four scam examples and one benign delivery confirmation from the project brief to the configured model. It prints each scenario’s returned classification and findings; it never prints the API key or full input text.

## Upload and request limits

- Text: at most 12,000 characters.
- Image: one PNG, JPEG, or WebP file up to 2 MiB (2,097,152 bytes). Base64 expansion and request overhead remain below the Netlify Functions buffered payload limit.
- Uploaded content is not persisted by PAUSE. It is sent to Gemini for the requested analysis.
- Free Gemini usage may process submitted content under Google's free-tier data terms. Review Google's current terms before using real personal or financial messages; paid-tier content is not used to improve Google's products according to the current pricing page.

## Abuse protection

Netlify applies a per-IP limit of 8 analysis requests per 60 seconds and 30 link inspections per 60 seconds. This is a basic shared-IP guard, not a user quota: people behind the same network share a bucket, and there is no account-based enforcement because PAUSE has no accounts. It does not stop distributed abuse or replace provider-side spending limits and monitoring. Function-level rate limits are enforced by Netlify at the configured function path.

## Limitations

- PAUSE does not verify the sender, identity, or actual destination of a link.
- Risk scores are indicative assessments, not calibrated probabilities or proof of fraud.
- Link results are preliminary structural analysis only; the submitted URL is never fetched and no threat-intelligence service is queried.
- Results depend on Gemini model quality and availability. Gemini free-tier quotas and rate limits can cause temporary failures.
- The model may miss warning signs or misread image text. Review the evidence and use independent verification before acting.
- PAUSE does not recover money, reverse transfers, or store analysis history.
