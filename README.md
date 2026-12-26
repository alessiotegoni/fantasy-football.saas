# K-Fantasy

App web non ufficiale di fantacalcio ispirata alla Kings League. Si crea una lega, si compone la rosa, si schiera la formazione e si sfidano gli altri partecipanti giornata dopo giornata. Non è affiliata alla Kings League.

> **Stato del progetto:** progetto personale del 2025, non più sviluppato attivamente. Le dipendenze non sono aggiornate e alcune parti sono incomplete (vedi [Parti incomplete](#parti-incomplete)).

## Funzionalità

**Account e leghe**
- Accesso con Google, Twitch o codice OTP via email.
- Leghe pubbliche o private (codice di invito e password).
- Gestione membri: ruoli, espulsioni, ban.
- Impostazioni di lega: crediti iniziali, rosa per ruolo, moduli, valori di bonus e malus, soglie gol, mercato.

**Squadra e formazione**
- Creazione della squadra e listone dei giocatori; inserimento e svincolo dalla rosa da parte dell'admin di lega.
- Formazione con drag and drop: modulo tattico, titolari, panchina e presidente.
- La formazione si può salvare solo prima dell'inizio della giornata.

**Mercato**
- Proposte di scambio con giocatori e crediti, da accettare o rifiutare.
- Aste in tempo reale (iniziali o di riparazione), con chiamate a turno, timer e partecipanti online.

**Calendario, giornate e classifica**
- Calendario con gironi di andata e ritorno e turni di riposo se le squadre sono dispari.
- Calcolo, ricalcolo e annullamento della giornata da parte dell'admin di lega.
- Classifica e indicazione delle posizioni di accesso alla fase finale.

**Area di gestione**
- Admin: split (i periodi del campionato), giornate, squadre reali, bonus e malus dei giocatori.
- Redazione: assegnazione dei voti ai giocatori.

## Stack

| Parte | Tecnologia |
| --- | --- |
| Framework | Next.js (App Router, Server Actions, Cache Components) |
| UI | React, Tailwind CSS, Radix UI, shadcn/ui |
| Linguaggio | TypeScript |
| Database | PostgreSQL su Supabase |
| ORM | Drizzle |
| Autenticazione, realtime, file | Supabase Auth, Realtime, Storage |
| Form e validazione | React Hook Form, Zod |
| Interazioni | dnd kit, TanStack Virtual |

## Scelte tecniche

**Cache con tag granulari.** Le query usano la direttiva `"use cache"` e sono etichettate per lega, squadra, partita o giocatore. Dopo una modifica si invalidano solo i tag coinvolti con `updateTag`.
Dove: `src/cache/helpers.ts`, `src/features/league/matches/queries/match.ts`.

**Calcolo della giornata.** Voto medio dei redattori, più bonus e malus con i valori scelti dalla lega, sostituzioni dalla panchina per ruolo, conversione del totale in gol tramite soglie configurabili. I risultati si scrivono in una transazione.
Dove: `src/features/league/admin/calculate-matchday/`, `src/features/league/matches/utils/`.

**Aste in tempo reale.** Il client ascolta i cambiamenti di Postgres (nomine, offerte, acquisti) e usa Presence per mostrare chi è online. Il server controlla crediti residui e posti liberi per ruolo.
Dove: `src/hooks/useAuction*.ts`, `src/hooks/useParticipantsPresence.ts`, `src/features/league/auctions/`.

**Validazione e permessi separati dalle azioni.** Le Server Action validano l'input con schemi Zod e delegano i controlli di autorizzazione e di dominio a moduli dedicati, divisi per funzionalità.
Dove: cartelle `schema/`, `permissions/` e `actions/` in `src/features/league/`.

**Scambi in transazione.** All'accettazione, giocatori e crediti si spostano insieme. Dopo la risposta, `after()` elimina le proposte non più valide.
Dove: `src/features/league/trades/actions/trade.ts`.

## Struttura

```
src/
  app/          rotte e pagine
  features/     logica per dominio: auth, dashboard, league
  components/   componenti condivisi
  contexts/     stato condiviso lato client
  hooks/        hook (aste, formazione, filtri)
  drizzle/      connessione e schema del database
  cache/        tag di cache
  services/     client Supabase e upload dei file
  schema/       helper di validazione
  lib/, utils/  funzioni di supporto
```

## Avvio in locale

Servono Node.js, npm e un progetto Supabase. **La repository da sola non basta a ricreare l'ambiente completo** (vedi sotto).

1. Installa le dipendenze:

```bash
npm install
```

2. Crea un file `.env` con queste variabili:

```
DATABASE_URL
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
SUPERADMIN_ID
NEXT_PUBLIC_SITE_URL      # facoltativa
NEXT_PUBLIC_VERCEL_URL    # facoltativa
```

3. Crea le tabelle. Le migrazioni non sono incluse: lo schema è in `src/drizzle/schema` e si può applicare con `npx drizzle-kit push`.

4. Avvia il server di sviluppo:

```bash
npm run dev
```

Per la build di produzione: `npm run build` e poi `npm run start`.

### Cosa manca nella repository

Questi passaggi vanno ricostruiti a mano su Supabase:

- trigger del database (per esempio quello che calcola la scadenza delle nomine d'asta);
- eventuali policy di Row Level Security;
- abilitazione di Realtime sulle tabelle delle aste;
- bucket di Storage `kik-league` e provider Google e Twitch;
- dati iniziali (ruoli, moduli tattici, tipi di bonus e malus, giocatori).

L'host delle immagini di Supabase è scritto in `next.config.ts` e va sostituito con il proprio.

## Parti incomplete

- **Premium:** le aste richiedono un abbonamento attivo di almeno un membro della lega, e senza premium si può stare in una sola lega. Il pagamento non è implementato.
- **Fase finale:** la classifica mostra chi vi accederebbe, ma gli scontri della fase finale non vengono generati.
- **Pagine segnaposto:** profilo utente, pagina premium, dettaglio giocatore, codici sconto e statistiche dei content creator, statistiche di squadra, supporto e termini.
