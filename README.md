# Mail-server

A small HTTP API that lets a trusted internal app send email out through a
self-hosted mail domain — one `POST /send-mail` call in, one message out.

It was built for my high school so teachers could send mail from our own
domain. This Node/Express service is only the thin front end: the real work
was standing up a **Linux server running [Postfix](https://www.postfix.org/)**
as the outbound mail server and configuring a **FortiGate** firewall in front
of it. This API just relays a request to that Postfix server over SMTP.

```
 client  ──HTTP──▶  Mail-server (this repo)  ──SMTP:25──▶  Postfix (Linux)  ──▶  recipient
                                                              ▲
                                                          FortiGate
```

## Stack

TypeScript · Express · [Nodemailer](https://nodemailer.com/) · Multer (attachments) · Helmet · CORS

## Setup

```bash
npm install        # postinstall compiles TypeScript → dist/
```

Create a `.env` in the project root with the SMTP credentials for the Postfix
account (`.env` is gitignored):

```env
USER=smtp-username
PASS=smtp-password
PORT=3000          # optional, defaults to 3000
```

The SMTP host (`cyberconsulting.se`), port (`25`) and `from` address
(`info@cyberconsulting.se`) are set in [index.ts](index.ts) — change them there
to point at your own mail server.

## Run

```bash
npm run dev        # watch mode: recompile + restart on change
npm start          # production: node dist/index.js
```

On start it logs `API up and running on port:<PORT>`.

## API

### `POST /send-mail`

`multipart/form-data`:

| Field        | Required | Description                          |
|--------------|----------|--------------------------------------|
| `mail`       | yes      | Recipient address                    |
| `subject`    | yes      | Email subject                        |
| `text`       | yes      | Email body (plain text)              |
| `attachment` | no       | A single file to attach              |

**Responses**

- `200 { "message": "Mail sent" }`
- `400 "Missing mail address" | "Missing email subject" | "Missing email text"`
- `500 { "error": "Failed to send mail." }`

**Example**

```bash
curl -X POST http://localhost:3000/send-mail \
  -F "mail=test@example.com" \
  -F "subject=ok" \
  -F "text=This is a test mail." \
  -F "attachment=@test/requirements.txt"
```

## Testing

The [`test/`](test/) folder has ready-made ways to hit the endpoint:

- **[send-mail.bat](test/send-mail.bat)** — one-line `curl` request.
- **[test.py](test/test.py)** — Python request with an attachment.
  Install deps first: `pip install -r test/requirements.txt`.
- **[keyGen.py](test/keyGen.py)** — generates a base32 secret for the planned
  TOTP auth (see below).

## Notes / TODO

- **Authentication is not implemented.** A TOTP-based scheme was scaffolded
  (`keyGen.py`, the commented-out `Authorization` header in `test.py`) but never
  wired up, so `/send-mail` is currently open. Don't expose it publicly without
  putting auth or a network boundary (the FortiGate/reverse proxy) in front.
- On Linux, `USER` is already a shell environment variable, so a `USER=` line in
  `.env` may be shadowed by the OS (dotenv doesn't override existing vars). If
  SMTP auth fails on the server, rename these to e.g. `SMTP_USER` / `SMTP_PASS`
  in both `.env` and `index.ts`.
