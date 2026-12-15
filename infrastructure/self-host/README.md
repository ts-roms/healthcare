# Self-hosted installation

The platform runs on the organization's own server from container images: no source code is installed. One Docker
Compose file starts everything; only an HTTPS proxy (Caddy) is reachable from outside.

| Service                                         | Image                                                    | Purpose                                                         |
| ----------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------- |
| `api`                                           | `healthcare-api`                                         | The API (also runs migrations and the first set-up)             |
| `notification-worker`, `integration-worker`     | `healthcare-notification-worker`, `…-integration-worker` | Text, email and push notices; outbound exchanges (PhilHealth)   |
| `staff`, `portal`                               | `healthcare-staff`, `healthcare-portal`                  | The staff app and MyHealth for patients                         |
| `kiosk` (optional)                              | `healthcare-kiosk`                                       | Patient self-service kiosk                                      |
| `postgres`, `redis`, `object-storage`, `clamav` | public images                                            | Database, queues, document storage, malware scanning of uploads |
| `speech` (optional)                             | `speaches` (public image)                                | Speech recognition for voice, on this server                    |
| `caddy`                                         | public image                                             | HTTPS for the three addresses; the only published ports         |

## What you need

- A Linux server (4 vCPU, 8 GB RAM, 50 GB disk to start) with Docker Engine 24+ and the Compose plugin.
- Three DNS names pointing at the server — the staff app, MyHealth and the API (e.g. `staff.clinic.ph`,
  `myhealth.clinic.ph`, `api.clinic.ph`) — and ports 80 and 443 open to the internet (for the certificates). A fourth
  for the kiosk if you use it.
- Access to the image registry (a token from the vendor).
- Optional: an SMTP account for email (password resets, notices).

## Install

1. Copy this folder's `docker-compose.yml`, `Caddyfile`, `.env.example` and `generate-env.sh` to the server, e.g.
   `/opt/healthcare`, and go there.
2. Create `.env` with fresh secrets, then edit the addresses, `ACME_EMAIL`, the organization and `SEED_ADMIN_EMAIL`:

   ```bash
   sh generate-env.sh
   nano .env
   ```

   **Back up `.env`.** `MFA_ENCRYPTION_KEY` and `INTEGRATION_PAYLOAD_KEY` encrypt data in the database: without them
   that data cannot be read after a restore.

3. Sign in to the registry and start:

   ```bash
   docker login ghcr.io            # user and token from the vendor
   docker compose pull
   docker compose up -d
   ```

   The first start downloads the malware signatures (a few minutes) and runs the database migrations (`migrate`, which
   exits when done). `docker compose ps` should then show every service running or healthy and `migrate` exited (0).

4. Create the organization, its first facility and the platform administrator (once):

   ```bash
   docker compose run --rm migrate node tools/db/seed.js
   ```

5. Open `https://<STAFF_DOMAIN>`, sign in with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`, and set up two-step
   verification when asked. Then remove `SEED_ADMIN_PASSWORD` from `.env`.

With the kiosk: set `KIOSK_DOMAIN` and start with `docker compose --profile kiosk up -d`.

## Update to a new release

```bash
# set VERSION in .env to the new release, then
docker compose pull
docker compose up -d
```

`migrate` applies the release's database migrations before the API and workers start again.

## Back up and restore

```bash
# database (keep these off the server)
docker compose exec -T postgres pg_dump -U healthcare -Fc healthcare > healthcare-$(date +%F).dump
# documents
docker run --rm -v healthcare_object-storage-data:/data -v "$PWD":/backup alpine tar czf /backup/documents-$(date +%F).tgz -C /data .
```

Restore into a fresh install (after step 3, before the seed): stop the applications, restore, start again.

```bash
docker compose stop api notification-worker integration-worker staff portal
docker compose exec -T postgres pg_restore -U healthcare -d healthcare --clean --if-exists < healthcare-YYYY-MM-DD.dump
docker compose up -d
```

Also keep `.env` (see step 2).

## Security notes

- The applications connect to PostgreSQL as a restricted role (`healthcare_api`, created by `migrate`) that cannot
  alter tables or rewrite the audit trail; only `migrate` holds the owner's password.
- PostgreSQL, Redis and document storage are reachable only on the compose network, without published ports; that is
  why `ALLOW_PLAINTEXT_PRIVATE_NETWORK` is set. Put nothing else on that network.
- Uploads are scanned by ClamAV; documents are encrypted at rest with `S3_SSE_MASTER_KEY`.
- Video consultations need a LiveKit server (`wss://`), set with `LIVEKIT_URL`, `LIVEKIT_API_KEY` and
  `LIVEKIT_API_SECRET` on `api`, and its address in `CSP_CONNECT_ORIGINS`.

## Voice on your own server

Staff can ask questions and dictate notes by voice (`docs/architecture/voice.md`). By default the browser's own speech
recognition is used, which may send audio to the browser's company. To keep audio on your server, run the optional
`speech` service ([Speaches](https://speaches.ai/), an OpenAI-compatible server over faster-whisper):

1. In `.env` set `SPEECH_URL=http://speech:8000` (`generate-env.sh` already filled in `SPEECH_API_KEY`; `SPEECH_MODEL`
   defaults to `Systran/faster-whisper-small`, which handles English and Filipino).
2. Start it with `docker compose --profile voice up -d`. The image is large (about 3 GB). Once the server is ready, the
   one-off `speech-model` service asks it to download the model into the `speech-models` volume (a few minutes; the
   server needs outbound internet once, then not again). Watch it with `docker compose logs -f speech-model`: it ends
   with "ready", or shows why the model could not be fetched.
3. In the staff app, voice now says the audio goes to your own speech server, and dictation into consultation notes
   appears (it is offered only with your own server).

Notes:

- The service has no published port; only the API reaches it, with the key. Do not publish it.
- This image is the CPU build (`SPEECH_IMAGE` overrides it, e.g. a CUDA build on a machine with a GPU). Speaches'
  documentation gives no memory or speed figures. Tried once here: a 3-second spoken question was transcribed in about
  3.5 seconds on a desktop CPU with the `small` model, and the first request after start about 11 seconds while the model
  loads. Record a few phrases of your own to measure it (`docs/runbooks/voice-evaluation.md`) before staff rely on it. If
  answers are slow, raise `SPEECH_TIMEOUT_MS` or choose a smaller model; if they are wrong, a larger one.
- `latest-cpu` follows the project's newest release: set `SPEECH_IMAGE` to a specific tag once you have validated one.
- Without `--profile voice` nothing changes: `SPEECH_URL` stays empty.

## Testing on one machine

Set `STAFF_DOMAIN=staff.localhost`, `PORTAL_DOMAIN=myhealth.localhost`, `API_DOMAIN=api.localhost`,
`KIOSK_DOMAIN=kiosk.localhost` and `LOCAL_CERTS=true`: `*.localhost` resolves to the machine itself and Caddy issues
local certificates (the browser warns until Caddy's root certificate is trusted).

## For the vendor: building the images

From the repository root: `infrastructure/self-host/build-images.sh 1.1.0` (add `PUSH=true` to push, after
`docker login`). See the comments in `Dockerfile`: one build stage compiles everything and each image copies only
compiled output and its production dependencies.
