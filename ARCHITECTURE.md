# Architecture Overview — ProxiSpeak-Geospatial-Proximity-Audio-Ecosystem

> Multi-component geospatial proximity audio system with client/world frontend, server/geo modules, Docker Compose, load-test scripts, and CI.

## Repository Structure (Top-Level)

- `.agents/`
- `.github/`
- `backend/`
- `certs/`
- `client/`
- `docs/`
- `scripts/`
- `server/`
- `.gitattributes`
- `.gitignore`
- `AGENTS.md`
- `docker-compose.yml`
- `GEMINI.md`
- `LICENSE`
- `package.json`
- `README.md`
- `SECURITY.md`

## How It Works

- Entry points and scripts are documented in [README.md](./README.md).
- Run `npm test` to execute the automated test suite.
- Automated CI checks run via GitHub Actions (`.github/workflows/`).

## Security & Governance

- **License:** [LICENSE](./LICENSE) (MIT)
- **Vulnerability Disclosure:** [SECURITY.md](./SECURITY.md)
- **Secrets Policy:** Never commit API keys, tokens, or credentials; all repositories are scanned clean.
