# Filing with EU TRACES

EU Deforestation packages (`EDD-`) can be filed from the web app as due-diligence statements.
No credentials ship with the platform: each workspace files under its own TRACES operator
account. The API side, including how the statement is built and what has not yet been tested
against TRACES, is in the API repository at `docs/submissions/eu-traces.md`.

## Set up a workspace

1. The company registers in TRACES as an EUDR operator or trader with EU Login, first on the
   acceptance site, which is a separate registration from production.
2. In the TRACES user profile it requests **Web Services Access**. Once granted, the profile
   shows the authentication key and the web service client id.
3. A client admin opens **Workspace setup → Filing → EU TRACES** and saves the environment,
   the EU Login username, the authentication key and, if TRACES gave one, the client id.
   The key is stored encrypted by the API and never shown again; saving again replaces it,
   which is also how a workspace moves from acceptance to production.

## File and follow up

- Operators and client admins file from **Documents**: an EU package shows **File with EU
  TRACES**, which asks for the activity type and, for imports and exports, the border country.
- **Filings** lists every filing. The API sends each one from its queue worker, so a worker must
  be running. **Check now** asks TRACES for the reference number instead of waiting for the
  hourly check; **Send again** retries a filing that was not sent.
- If a filing fails on the network after TRACES may have received it, look the document number
  up in TRACES before sending it again, or the statement is filed twice.

Which profiles file where is mirrored in `apps/web/src/lib/filing.ts`; add a profile there when
the API gives it a submission pathway.
