# Deploy (done by the user)
1. `npm ci && npm run typecheck && npm test && npm run build`
2. Create a public GitHub repo; push. Check no .env or real samples are tracked.
3. vercel.com: New Project, import the repo, accept Next.js defaults.
4. Optional: add ANTHROPIC_API_KEY in environment variables (usage is billed).
5. Deploy. Test both samples, a PDF and a phone on mobile data.
6. Put the live URL in README and the submission.
Rollback: Vercel Deployments, promote the previous one.