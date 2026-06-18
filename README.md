# Cortina - Ticketing cultural

Cortina este o platformă web full-stack pentru publicarea spectacolelor, rezervarea locurilor, emiterea biletelor digitale și validarea accesului prin cod QR. Proiectul a fost realizat de **Loghin Iuliana** în cadrul practicii ce anticipează probele de absolvire, desfășurată la **Buildtime Technologies S.R.L.**

## Funcționalități

- pagină publică pentru fiecare instituție culturală;
- program de spectacole cu rute bazate pe slug;
- versiune demo separată de fluxul real;
- hartă interactivă pentru selectarea locurilor;
- rezervări persistente și blocarea locurilor ocupate;
- bilete digitale cu cod QR;
- confirmări prin email cu dată, oră și loc;
- scanner QR cu protecție împotriva reutilizării biletului;
- portal administrativ pentru evenimente, săli, comenzi și spectatori;
- încărcarea posterelor și configurarea sălilor;
- integrare iframe pentru site-urile instituțiilor;
- notificări Telegram pentru solicitările de configurare a sălilor.

> Plata este simulată în versiunea curentă. Integrarea unui procesator real reprezintă o dezvoltare viitoare.

## Tehnologii

| Componentă | Tehnologie |
|---|---|
| Frontend | React 19, Vite, React Router, Axios |
| Backend | NestJS 11, TypeScript |
| Baza de date | PostgreSQL, Prisma ORM |
| Autentificare | JWT, bcrypt |
| Bilete | qrcode, Nodemailer |
| Scanare | html5-qrcode |
| Deploy | Docker, Coolify, GitHub |

## Structură

```text
cortina-ticketing-platform/
├── client/                 # aplicația React
│   ├── src/pages/          # pagini publice și administrative
│   ├── src/components/     # componente reutilizabile
│   └── public/             # imagini și resurse statice
└── server-nest/            # API-ul NestJS
    ├── src/                # module, controlere și servicii
    ├── prisma/             # schemă, migrații și date demo
    └── public/             # postere și imagini încărcate
```

## Instalare locală

### Cerințe

- Node.js 22+
- PostgreSQL 16+
- npm

### 1. Baza de date și backendul

```bash
cd server-nest
npm install
```

Copiază `.env.example` în `.env` și completează cel puțin:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/directticketing"
JWT_SECRET="replace-with-a-long-random-secret"
NODE_ENV="development"
PORT="3001"
CLIENT_URL="http://localhost:5173"
SEED_ADMIN_EMAIL="admin@example.com"
SEED_ADMIN_PASSWORD="choose-a-local-password"
```

Aplică migrațiile, încarcă datele demonstrative și pornește API-ul:

```bash
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

### 2. Frontendul

Într-un terminal separat:

```bash
cd client
npm install
npm run dev
```

Aplicația este disponibilă la `http://localhost:5173`, iar API-ul la `http://localhost:3001/api`.

## Rute utile

| Rută | Descriere |
|---|---|
| `/` | Pagina principală Cortina |
| `/demo` | Programul demonstrativ |
| `/teatrul-national-chisinau` | Pagina publică reală |
| `/admin` | Portalul instituției |
| `/iframe?eventId=...` | Integrarea unui eveniment |
| `/teatrul-national-chisinau/scan` | Scannerul de bilete |

## Configurări opționale

Pentru trimiterea biletelor prin Gmail se configurează `EMAIL_USER`, `EMAIL_PASS` și `EMAIL_FROM`. Pentru notificările Telegram se configurează `TELEGRAM_BOT_TOKEN` și `TELEGRAM_CHAT_ID`. Valorile reale trebuie păstrate numai în `.env` sau în variabilele de mediu ale platformei de deploy.

## Securitate

- fișierele `.env`, logurile și directoarele `node_modules` nu sunt versionate;
- parolele administratorilor sunt stocate sub formă de hash bcrypt;
- operațiile administrative sunt protejate prin JWT;
- tokenurile Gmail și Telegram nu trebuie introduse în cod sau în GitHub.

## Autor

**Loghin Iuliana** - grupa P-2241, Centrul de Excelență în Informatică și Tehnologii Informaționale, Chișinău, 2026.
