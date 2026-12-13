# DealMaster2000

[Research workspace](https://pickmaster2000.github.io/dealmaster2000/)

Current release: static research links, manual checkout comparison and ChatGPT research handoff. No live price backend is deployed.

## Development
- Server adapters for optional SerpApi and YouTube Data API (credentials not configured).
- Hybrid provider orchestration, bounded in-memory cache, concurrent request deduplication and failure isolation.
- Open Food Facts barcode lookup adapter for food identification only; no price coverage. Attribution required. Review API terms and rate limits before enabling publicly.
- Regression tests: `node --test server/search.test.mjs`. GitHub Actions runs tests on pushes.

## Next milestone
Deploy a secure, rate-limited backend using a permitted free hosting option, connect authorized providers, expose normalized results in the frontend, verify exact models and conditions, and test live searches. Unknown shipping, tax and coupons must remain unknown, never zero. No paid services or secrets in repository. Automated price search remains incomplete.
