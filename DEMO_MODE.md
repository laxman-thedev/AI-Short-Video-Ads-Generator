# UGC Flow Demo Mode

Demo Mode replays saved Cloudinary media through Create and Generation Result. It still requires Clerk, an existing user with app credits, a working Prisma database and internet access to Cloudinary. It uses no Google key, AI quota or extra database columns. A successful run spends 15 app credits from both the total and daily balances. Use a test account and a separate test database for previews.

## Run the branch

1. Run `git fetch origin` and `git switch feat/demo-mode`. Keep the existing server database, Clerk and Cloudinary settings. Use the normal project setup for a new checkout, including installing the existing packages in both folders. No migration is needed for an existing database.
2. Set `DEMO_MODE=true` in `server/.env`. Start or restart the server with `npm start` inside `server`. Confirm that `http://localhost:5000/api/project/demo` returns `enabled: true` and four samples. Adjust the port if necessary.
3. Set `VITE_BASEURL=http://localhost:5000` in `client/.env`, keep the matching Clerk publishable key and run `npm run dev` inside `client`. Open `http://localhost:5173/generate`. Check the mode indicator before submitting.
4. For PR #12, set the server project's **Preview** variable `DEMO_MODE=true` for `feat/demo-mode` and redeploy the server. Sign in through Vercel Authentication with access to both projects. Open the [branch mode endpoint](https://ai-short-video-ads-generat-git-d77100-laxmans-projects-45dbf65c.vercel.app/api/project/demo), confirm `enabled: true`, then open [Create](https://ai-short-video-ads-generat-git-d77100-laxmans-projects-45dbf65c.vercel.app/generate). The frontend branch alias routes /api requests to the server branch alias using a protected rewrite. No frontend environment change is required for this URL. Use the branch alias, since individual deployment URLs and other hosts continue using the configured API URL. If Vercel changes these aliases, update client/vercel.json and client/src/configs/axios.ts together.

## Test the workflow

- Sign in with at least 15 total and daily credits. In Create, select Marshall Speaker or Shoes for portrait, or Simple Head Phones or Plain Short Sleeve T Shirt for landscape. The picker fills the same two file inputs as manual uploads, sets the ratio and supplies editable names. Prompts are stored but do not change the media.
- Select Generate Image. After roughly 5.5 seconds plus network time, verify the result, image download and 5-credit charge. Select Generate Video. After roughly 11 seconds plus network time, check playback, download and the 10-credit charge. Refresh and reopen the same project from My Generations. Publishing remains optional.
- For manual testing, download the exact productUrl and modelUrl files from the config and put each in the matching field. Changing the filename is fine. Editing, recompressing, swapping files or choosing the other ratio should reject the request without a charge.
- Verify that an unavailable output, low balance or duplicate video request does not charge for a failed attempt. A failed video leaves the existing image intact. If a host kills a request before the server can finish, check the project's isGenerating flag before retrying.
- To restore live generation, configure the original Google key and Cloudinary credentials, set `DEMO_MODE=false` or remove it, restart or redeploy the server and refresh the client. Confirm the endpoint reports disabled and the picker disappears. New submissions now use paid providers. Existing projects retain their saved URLs.

## Add a combination

Edit `server/configs/demo.ts`. Copy one entry and assign a unique id and descriptive productName. Use only assets approved for public distribution. The repository is public and the sample picker exposes the input URLs.

1. Upload the two source images (each at most 1 MiB), the corresponding generated image and the matching MP4 to Cloudinary. Copy their public HTTPS secure URLs into productUrl, modelUrl, generatedImage and generatedVideo respectively. Use original, versioned URLs without automatic conversion, expiring signatures or transformations. Inputs need browser CORS access. Outputs must respond to HEAD with the right image or video content type.
2. On Windows, run these commands for each source, replacing the placeholders with the exact URLs from the entry.

```powershell
curl.exe -fL "<productUrl>" -o product.bin
curl.exe -fL "<modelUrl>" -o model.bin
(Get-FileHash product.bin -Algorithm SHA256).Hash.ToLowerInvariant()
(Get-FileHash model.bin -Algorithm SHA256).Hash.ToLowerInvariant()
```

3. Paste the two digests into productHash and modelHash in that order. Set aspectRatio to `9:16` or `16:9`. Keep each ordered pair of hashes plus ratio unique. Also keep each generated image URL plus ratio unique because the video action looks up the saved image on the signed-in user's project.
4. Restart or redeploy the server and refresh Create. Test the new pair and a deliberate mismatch. Keep the referenced assets available for previously saved projects.
