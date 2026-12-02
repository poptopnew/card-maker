CHRISTMAS BEACH CARD MAKER — WEB SHARING TEST

IMPORTANT: This is a Netlify FUNCTIONS project, not just a static website.
The Netlify Drop / manual drag-and-drop uploader does NOT build the required
serverless function or install @netlify/blobs. Do NOT upload this ZIP directly
to Netlify Drop expecting sharing links to work.

Recommended deployment:
1. Extract the ZIP into a new folder.
2. Put the folder contents in a GitHub repository (index.html, package.json,
   netlify.toml and netlify/functions/card.mjs at the repository root).
3. In Netlify choose Add new project > Import an existing project > GitHub.
4. Select the repository, confirm the publish directory is '.' and deploy.
   Netlify should install the package and deploy the card function.
5. Visit the new site, make a card, and select Create sharing link at Step 5.
6. Open the link in a private/incognito window to check it as a recipient.

Your previous Netlify site can remain untouched while you test a new one.

IMPORTANT PRIVACY: Anyone with a sharing link can see the uploaded photograph
and greeting. The link is unlisted, NOT password protected. This demo has no
account login, moderation, deletion or retention/expiry controls. Do not
publish sensitive images. Add abuse protection, deletion and retention rules
before selling to customers.

Netlify Blobs storage and functions usage are subject to your Netlify plan.
