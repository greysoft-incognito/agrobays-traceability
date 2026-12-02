/**
 * Generated from the Agrobays API OpenAPI spec by `pnpm generate`. Do not edit by hand.
 * Source: https://raw.githubusercontent.com/greysoft-incognito/agrobays-traceability-api/main/docs/openapi.json
 */
export interface paths {
    "/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            api: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/access-logs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Who read or changed what in this workspace, newest first. Filter by `channel`, `decision`
         *     or `subject` (a batch, crate or actor code)
         */
        get: operations["access-logs.index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/account/update-profile-picture": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Update the user profile picture */
        post: operations["update.profile.picture"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/account/update-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Update the user password */
        post: operations["update.password"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Display a listing of the resource */
        get: operations["index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/account/{identifier}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Update the specified resource in storage */
        put: operations["update"];
        post?: never;
        /** Mark the user for deletion */
        delete: operations["destroy"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/actors/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Counts of actors by type and by verification status */
        get: operations["actors.summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/actors": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List actors, filtered by type, verification status or a code/pseudonym search */
        get: operations["actors.index"];
        put?: never;
        /** Register an actor with their identity */
        post: operations["actors.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/actors/{actor}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["actors.show"];
        /** Change an actor's roles, site or verification status */
        put: operations["actors.update"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/attachments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Attachments, newest first. Filter by `event_id` */
        get: operations["attachments.index"];
        put?: never;
        /**
         * Upload a photo or document. Send the field app's own `id` so a retried upload is stored once,
         *     and `event_id` to tie a photo to the event it was taken for
         */
        post: operations["attachments.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/attachments/{attachment}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["attachments.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/attachments/{attachment}/download": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The stored file */
        get: operations["attachments.download"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Sign in with email and password and receive an API token */
        post: operations["login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The signed-in user in the active tenant */
        get: operations["auth.me"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Destroy an authenticated session */
        post: operations["auth.logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/account/devices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["authenticated.devices"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/account/devices/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Destroy all selected authenticated sessions */
        post: operations["devices.logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/account/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Destroy an authenticated session */
        post: operations["logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/batches": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List batches, newest first. Filter by `kind`, `origin_id` or a code prefix in `q` */
        get: operations["batches.index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/batches/{batch}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["batches.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/batches/{batch}/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The batch's history, oldest first: events on the batch and on everything upstream of it,
         *     from harvest on. Pass `scope=own` for events on this batch only
         */
        get: operations["batches.events"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/batches/{batch}/genealogy": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The backward genealogy in stage columns, for display. `view=buyer` shows pseudonyms;
         *     members who can't see identities always get that view
         */
        get: operations["batches.genealogy"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/batches/{batch}/trace": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Every batch upstream (`direction=backward`, the default) or downstream (`forward`) of this
         *     one, with the share of this batch each accounts for or received
         */
        get: operations["batches.trace"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/commodities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Commodity types configured for the tenant */
        get: operations["commodities.index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/configurations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Display a listing of the resource */
        get: operations["configurations.index"];
        put?: never;
        /** Save the configuration */
        post: operations["configurations.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/configurations/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Display the specified resource */
        get: operations["configurations.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/dashboard": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The command center for a week (Monday to Saturday): collection, packing, crates ready
         *     for a certificate under the active profile, events waiting on phones, cycle progress,
         *     what needs attention and the latest activity. `week` is any day in it, default today
         */
        get: operations["dashboard"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/data-dictionary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The tenant's data dictionary, optionally for one group (such as `hygiene`) or subject */
        get: operations["data-dictionary.index"];
        put?: never;
        /** Add a tenant-owned dictionary key */
        post: operations["data-dictionary.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Issued documents, newest first. Filter by `batch_code` */
        get: operations["documents.index"];
        put?: never;
        /** Issue the profile's document from a validation run that met every requirement */
        post: operations["documents.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/documents/{document}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["documents.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/documents/{document}/download": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The document in one of its download formats
         * @description `pdf`, the canonical `json` package whose SHA-256 is the content hash, or a package format of
         *     the issuing profile. The document's `downloads` lists them.
         */
        get: operations["documents.download"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List events, newest first. Filter by `type`, `status` (accepted, flagged) or `current=1`
         *     to leave out events a correction replaced
         */
        get: operations["events.index"];
        put?: never;
        /**
         * Record one event. The body is validated against the published event schemas, then projected
         *     into the genealogy. Sending the same id again returns the stored event with 200; the same id
         *     with different data is a 409. Quantity problems do not reject the event: it is stored with
         *     status `flagged` and a list of flags
         */
        post: operations["events.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{event}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["events.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/schemas/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List published event payload schemas */
        get: operations["schemas.events.index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/schemas/events/examples/{type}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Download an example payload for an event type */
        get: operations["schemas.events.example"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/schemas/events/{file}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Download a raw JSON Schema file: `harvest.collected.json` for the newest version,
         *     `harvest.collected.v1.json` for a pinned one, or `envelope.v1.json` / `common.v1.json`
         */
        get: operations["schemas.events.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/facts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Facts about one subject. Pass `current=1` for only the newest value per key. Facts about
         *     actors are personal details, so only members who see identities can read them
         */
        get: operations["facts.index"];
        put?: never;
        /** Record a fact checked against the data dictionary */
        post: operations["facts.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/label-codes/reserve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reserve a block of crate label codes for printing. Record the print run afterwards with a
         *     `labels.printed` event
         */
        post: operations["label-codes.reserve"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/members": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Members of the current workspace with their access level and device activity */
        get: operations["members.index"];
        put?: never;
        /**
         * Add someone to the workspace by email or phone. A new person gets an account they sign in
         *     to with a phone code or a password reset
         */
        post: operations["members.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/members/{user}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove a member from the workspace. Their account stays */
        delete: operations["members.destroy"];
        options?: never;
        head?: never;
        /** Change a member's access level */
        patch: operations["members.update"];
        trace?: never;
    };
    "/auth/reset-password/check-code": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Handle an incoming check password request */
        post: operations["password.code.check"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/reset-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Handle an incoming new password request */
        post: operations["password.update"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/account/notifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Display a listing of the resource */
        get: operations["notifications.index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/account/notifications/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove the specified resource from storage */
        delete: operations["notifications.destroy"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/configurations/notifications/templates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Display a listing of the resource */
        get: operations["templates.index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/configurations/notifications/templates/{template}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Display the specified resource */
        get: operations["templates.show"];
        /** Update the specified resource in storage */
        put: operations["templates.update"];
        post?: never;
        delete: operations["templates.destroy"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/origins": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List origins, optionally for one actor or of one kind */
        get: operations["origins.index"];
        put?: never;
        /** Register an origin from a GeoJSON Point (point, facility) or Polygon (plot) */
        post: operations["origins.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/origins/{origin}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["origins.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/forgot-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Handle an incoming password reset link request */
        post: operations["password.email"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/otp/request": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Send a sign-in code by SMS. Always answers the same way, whether or not the phone is registered */
        post: operations["auth.otp.request"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/otp/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Exchange a sign-in code for a long-lived device token and the field actor */
        post: operations["auth.otp.verify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profiles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Destination profiles: enabled in this workspace, available to enable, or planned */
        get: operations["profiles.index"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profile-versions/{profileVersion}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["profile-versions.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/crates/{code}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * What a shopper sees after scanning a crate label. No sign-in. Pass `tenant` (a workspace
         *     slug) only when the same code is printed by more than one workspace
         */
        get: operations["public.crates.show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/register/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Say whether sign-ups are open, so clients only offer sign-up when it works */
        get: operations["register.status"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/register": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Handle an incoming registration request */
        post: operations["register"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/register/preflight/{token}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Log the newly registered user in */
        get: operations["register.preflight"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/sites": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["sites.index"];
        put?: never;
        post: operations["sites.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/sync/bootstrap": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Reference data, open batches, tasks and code blocks for a field device. Pass the last
         *     `cursor` as `since` to get only origins and batches that changed after it. Code blocks
         *     belong to the `X-Device-Id` header's device, or else to the sign-in token
         */
        get: operations["sync.bootstrap"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/sync": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Record queued events from a device, in order. Each event is stored or refused on its own,
         *     so one bad entry does not hold back the rest. `queued` is how many events the device still
         *     holds after this push; it feeds the command center's waiting-to-sync count
         */
        post: operations["events.sync"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Display a listing of the resource */
        get: operations["users.index"];
        put?: never;
        /** Store a newly created resource in storage */
        post: operations["users.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/users/{user}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Display the specified resource */
        get: operations["users.show"];
        /** Update the specified resource in storage */
        put: operations["users.update"];
        post?: never;
        /** Remove the specified resource from storage */
        delete: operations["users.destroy"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/validation-runs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Check a batch against a profile version and record the result: the gap report */
        post: operations["validation-runs.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/validation-runs/latest": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The most recent recorded run for a batch and profile version */
        get: operations["validation-runs.latest"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/validation-runs/lots": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Graded lots, newest first, each checked as it stands now against `profile_version_id`
         *     (default: the latest version of this workspace's profile). Nothing is recorded
         */
        get: operations["validation-runs.lots"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/verify/with-code/{type}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Ping the verification notification to know the status */
        get: operations["verification.show"];
        /** Mark the authenticated user's email address as verified */
        put: operations["verification.update"];
        /** Send a new email verification notification */
        post: operations["verification.store"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /**
         * AccessAction
         * @description Reads and changes worth an audit line.
         * @enum {string}
         */
        AccessAction: "crate.public_read" | "genealogy.read" | "trace.read" | "identity.read" | "member.added" | "member.changed" | "member.removed" | "validation.run" | "document.issued" | "document.downloaded" | "attachment.read";
        /**
         * AccessChannel
         * @enum {string}
         */
        AccessChannel: "public" | "buyer" | "admin" | "operator" | "producer";
        /**
         * AccessLevel
         * @description The four access levels a member can hold inside a tenant, stored as spatie roles scoped to the tenant.
         * @enum {string}
         */
        AccessLevel: "producer" | "client_admin" | "buyer_auditor" | "operator";
        /** AccessLogCollection */
        AccessLogCollection: components["schemas"]["AccessLogResource"][];
        /** AccessLogResource */
        AccessLogResource: {
            id: string;
            summary: string;
            action: components["schemas"]["AccessAction"];
            subject_ref: string | null;
            /** Format: date-time */
            occurred_at: string;
            /** @enum {string} */
            context_label: "denied" | "public view" | "buyer view" | "client admin" | "operator" | "producer";
            /** @enum {string} */
            decision: "allowed" | "denied";
            channel: components["schemas"]["AccessChannel"];
        };
        /** ActorCollection */
        ActorCollection: (components["schemas"]["ActorResource"] & Record<string, never>)[];
        /** ActorResource */
        ActorResource: {
            id: string;
            code: string;
            type: components["schemas"]["ActorType"];
            roles: components["schemas"]["ActorType"][];
            pseudonym: string;
            verification_status: components["schemas"]["VerificationStatus"];
            /** Format: date-time */
            verified_at: string | null;
            /** @description Whether the actor agreed to show their farm name on public crate pages. */
            discloses_name_publicly: boolean;
            site_id: string | null;
            site?: {
                id: string;
                code: string;
                name: string;
            } | null;
            user_id: number | null;
            identity?: {
                legal_name: string | null;
                phone: string | null;
                documents: unknown[];
            };
            /** Format: date-time */
            created_at: string | null;
            /** Format: date-time */
            updated_at: string | null;
        };
        /** ActorSummaryResource */
        ActorSummaryResource: {
            total: number;
            by_type: {
                [key: string]: number;
            };
            by_verification_status: {
                [key: string]: number;
            };
        };
        /**
         * ActorType
         * @enum {string}
         */
        ActorType: "producer" | "aggregator" | "processor" | "distributor" | "transporter" | "buyer" | "agent";
        /** AttachmentCollection */
        AttachmentCollection: components["schemas"]["AttachmentResource"][];
        /** AttachmentResource */
        AttachmentResource: {
            id: string;
            event_id: string | null;
            name: string | null;
            mime: string;
            size: number;
            sha256: string;
            uploaded_by: number | null;
            /** Format: date-time */
            created_at: string;
            download_url: string;
        };
        /** AuthSessionResource */
        AuthSessionResource: {
            token: string;
            expires_at: string | null;
            abilities: string;
            user: components["schemas"]["UserResource"];
            actor?: components["schemas"]["FieldActorResource"] | null;
        };
        /** BatchCollection */
        BatchCollection: (components["schemas"]["BatchResource"] & Record<string, never>)[];
        /**
         * BatchKind
         * @enum {string}
         */
        BatchKind: "harvest" | "lot" | "graded" | "crate";
        /** BatchResource */
        BatchResource: {
            id: string;
            code: string;
            kind: components["schemas"]["BatchKind"];
            stage: string;
            quantity: number;
            unit: string;
            allocated: number;
            remaining: unknown;
            grade: string | null;
            custody_model: components["schemas"]["CustodyModel"] | null;
            commodity?: {
                key: string;
                name: string;
            } | null;
            origin?: {
                id: string;
                code: string;
                name: string | null;
            } | null;
            /** Format: date-time */
            produced_at: string;
            dispatch_code: string | null;
            /** Format: date-time */
            dispatched_at: string | null;
            holder_ref: string | null;
            /** Format: date-time */
            delivered_at: string | null;
            created_by_event_id: string;
        };
        /**
         * CaptureMethod
         * @enum {string}
         */
        CaptureMethod: "gps" | "map_drawn" | "imported";
        /** CommodityTypeCollection */
        CommodityTypeCollection: components["schemas"]["CommodityTypeResource"][];
        /** CommodityTypeResource */
        CommodityTypeResource: {
            key: string;
            name: string;
            unit: string;
            pieces_per_unit: number | null;
            piece_name: string | null;
            grades: string[];
            stages: string[];
        };
        /** ConfigurationResource */
        ConfigurationResource: {
            [key: string]: unknown;
        };
        /**
         * CustodyModel
         * @enum {string}
         */
        CustodyModel: "identity_preserved" | "segregated" | "mass_balance";
        /** DashboardResource */
        DashboardResource: {
            week: {
                start: string;
                end: string;
            };
            stats: {
                collected: {
                    crates: number;
                    farms: number;
                    daily: number[];
                };
                packed: {
                    crates: number;
                    rejected: number;
                    flagged: number;
                };
                ready: {
                    crates: number;
                    of: number;
                    with_gaps: number;
                };
                unsynced: {
                    events: number;
                    devices: number;
                };
            };
            cycle: {
                status_label: string;
                steps: {
                    key: string;
                    label: string;
                    detail: string;
                    /** @enum {string} */
                    state: "done" | "current" | "upcoming";
                }[];
            };
            attention: {
                id: string;
                /** @enum {string} */
                kind: "unverified_actor" | "quantity_breach" | "device_offline" | "precision_gap";
                title: string;
                detail: string;
                link: {
                    /** @enum {string} */
                    screen: "actor" | "validation" | "access" | "origin";
                    ref: string;
                };
            }[];
            activity: components["schemas"]["TraceEventResource"][];
        };
        /** DeviceTokenCollection */
        DeviceTokenCollection: components["schemas"]["DeviceTokenResource"][];
        /** DeviceTokenResource */
        DeviceTokenResource: {
            id: number;
            name: string;
            platform: unknown[] | null | string;
            platform_id: string;
            current: boolean;
            last_used: string | null;
        };
        /** DictionaryKeyCollection */
        DictionaryKeyCollection: components["schemas"]["DictionaryKeyResource"][];
        /** DictionaryKeyResource */
        DictionaryKeyResource: {
            key: string;
            label: string;
            group: string;
            value_type: components["schemas"]["ValueType"];
            unit: string | null;
            options: string[];
            subjects: string[];
            owner: string;
            help: string | null;
        };
        /** DocumentCollection */
        DocumentCollection: components["schemas"]["DocumentListResource"][];
        /** DocumentListResource */
        DocumentListResource: {
            id: string;
            number: string;
            batch_code: string;
            type_label: string;
            /** Format: date-time */
            issued_at: string;
        };
        /** DocumentResource */
        DocumentResource: {
            id: string;
            number: string;
            type: string;
            type_label: string;
            batch_code: string;
            /** Format: date-time */
            issued_at: string;
            validation_run_id: string;
            profile_version: {
                id: string;
                slug: string;
                name: string;
                version: string;
                met: number;
                total: number;
            };
            content_hash: string;
            verify_path: string;
            fields: {
                label: string;
                value: string;
                mono?: boolean;
            }[];
            lineage: string[];
            /** @description Download path per format: pdf, json and the package formats of the issuing profile. */
            downloads: {
                [key: string]: string;
            };
        };
        /** EventCollection */
        EventCollection: components["schemas"]["EventResource"][];
        /** EventResource */
        EventResource: {
            id: string;
            type: string;
            stage: string;
            schema_version: number;
            summary: string;
            status: string;
            flags: {
                flag: string;
                detail: string;
            }[];
            actor_id: number | null;
            device_id: string | null;
            site_id: string | null;
            /** Format: date-time */
            occurred_at: string;
            /** Format: date-time */
            recorded_at: string;
            supersedes: string | null;
            superseded_by?: string | null;
            /** @description The payload as captured, which can name farms and people. Null for members who see pseudonyms. */
            payload: unknown[] | null;
        };
        /** EventSchemaCollection */
        EventSchemaCollection: components["schemas"]["EventSchemaResource"][];
        /** EventSchemaResource */
        EventSchemaResource: {
            type: string;
            stage: string;
            version: string;
            url: string;
            example_url: string;
        };
        /** FactCollection */
        FactCollection: components["schemas"]["FactResource"][];
        /** FactResource */
        FactResource: {
            id: string;
            subject_type: string;
            subject_id: string;
            key: string;
            value: string | number | boolean | null;
            unit: string | null;
            evidence_id: string | null;
            recorded_by: number | null;
            event_id: string | null;
            /** Format: date-time */
            recorded_at: string;
        };
        /**
         * FactSubject
         * @enum {string}
         */
        FactSubject: "actor" | "origin" | "batch" | "site";
        /** FieldActorResource */
        FieldActorResource: {
            id: string;
            code: string;
            name: string | null;
            type: components["schemas"]["ActorType"];
            roles: Record<string, never>;
            tenant: {
                id: string;
                name: string;
            } | null;
            site: components["schemas"]["SiteResource"] | null;
        };
        /** FieldBootstrapResource */
        FieldBootstrapResource: {
            actor: components["schemas"]["FieldActorResource"] | null;
            commodity: {
                key: string;
                name: string;
                unit: string;
                pieces_per_unit: number | null;
                piece_name: string | null;
                grades: string[];
            } | null;
            dictionary: {
                key: string;
                label: string;
                group: string;
                /** @enum {string} */
                value_type: "string" | "number" | "integer" | "boolean" | "date" | "enum" | "file";
                unit: string | null;
                options: string[];
                subjects: string[];
                help: string | null;
            }[];
            origins: {
                id: string;
                code: string;
                name: string;
                actor_name: string | null;
                /** @enum {string} */
                kind: "point" | "polygon" | "facility";
                geometry: {
                    latitude: number;
                    longitude: number;
                    accuracy: number | null;
                }[];
                accuracy_m: number | null;
                area_ha: number | null;
                facts: {
                    [key: string]: unknown;
                };
            }[];
            batches: {
                code: string;
                /** @enum {string} */
                kind: "harvest" | "lot" | "graded" | "crate";
                commodity: string | null;
                quantity: number;
                unit: string;
                stage: string;
                /** @enum {string} */
                status: "open" | "consumed" | "dispatched";
                origin_id: string | null;
                custody: string | null;
                grade: string | null;
                parents: string[];
                meta: Record<string, never>;
                created_at: string;
                updated_at: string;
            }[];
            tasks: {
                id: string;
                /** @enum {string} */
                kind: "receive" | "grade" | "pack";
                title: string;
                subtitle: string;
                batch_code: string;
                due_label: string | null;
                position: number;
                done: number;
            }[];
            buyers: {
                id: string;
                name: string;
                kind: string;
                verified: boolean;
            }[];
            vehicles: {
                id: string;
                plate: string;
                driver: string;
            }[];
            label_ranges: {
                prefix: string;
                from: number;
                to: number;
                width: number;
            }[];
            cursor: string;
        };
        /** GenealogyResource */
        GenealogyResource: {
            root: string;
            root_label: string;
            /** @enum {string} */
            view: "full" | "buyer";
            traced_origins: number;
            stages: {
                stage: string;
                label: string;
                nodes: {
                    code: string;
                    stage: string;
                    quantity: number;
                    unit: string;
                    title: string;
                    lines: string[];
                    occurred_at: string;
                    custody_model: string | null;
                    on_path: boolean;
                    selected: boolean;
                    share: number | null;
                    group_count?: number;
                }[];
            }[];
            links: {
                from: string;
                to: string;
                /** @enum {string} */
                kind: "merge" | "split" | "transform";
                quantity: number;
            }[];
            detail: {
                commodity_label: string;
                origin: string;
                location: string;
                producer: string;
                inspector: string | null;
                share: string;
            };
            privacy_note: string;
        };
        /** LabelRangeResource */
        LabelRangeResource: {
            prefix: string;
            from: number;
            to: number;
            width: number;
            first_code: string;
            last_code: string;
        };
        /** LoginRequest */
        LoginRequest: {
            /** Format: email */
            email: string;
            password: string;
        };
        /** LotValidationCollection */
        LotValidationCollection: components["schemas"]["LotValidationResource"][];
        /** LotValidationResource */
        LotValidationResource: {
            lot_code: string;
            farm: string;
            crates: number;
            status: components["schemas"]["RunStatus"];
            gap_count: number;
            gaps_summary: string | null;
        };
        /** MemberCollection */
        MemberCollection: components["schemas"]["MemberResource"][];
        /** MemberResource */
        MemberResource: {
            id: string;
            name: string;
            initials: string;
            email: string;
            phone: string | null;
            access_level: components["schemas"]["AccessLevel"];
            role_label: string;
            devices_label: string;
            /** @enum {string} */
            status: "active" | "offline" | "invited";
            /** Format: date-time */
            last_seen_at: string | null;
        };
        /** MessageResource */
        MessageResource: string[];
        /** NotificationCollection */
        NotificationCollection: components["schemas"]["NotificationResource"][];
        /** NotificationResource */
        NotificationResource: {
            id: string;
            title: string;
            message: string;
            readAt: string;
            important: string | boolean;
            createdAt: string;
        };
        /** NotificationTemplateCollection */
        NotificationTemplateCollection: components["schemas"]["NotificationTemplateResource"][];
        /** NotificationTemplateResource */
        NotificationTemplateResource: {
            id: number;
            key: string;
            subject: string;
            plain: string;
            html: string;
            args: {
                [key: string]: string;
            };
            active: boolean;
            allowed: string | null;
        };
        /** OriginCollection */
        OriginCollection: components["schemas"]["OriginResource"][];
        /**
         * OriginKind
         * @enum {string}
         */
        OriginKind: "point" | "polygon" | "facility";
        /** OriginResource */
        OriginResource: {
            id: string;
            code: string;
            /** @description Null for members who see farms by pseudonym. */
            name: string | null;
            kind: components["schemas"]["OriginKind"];
            actor_id: string;
            site_id: string | null;
            /** @description GeoJSON Point or Polygon in WGS84, exactly as captured. */
            geometry: {
                /** @enum {string} */
                type: "Point" | "Polygon";
                coordinates: unknown[];
            };
            accuracy_m: number | null;
            capture_method: components["schemas"]["CaptureMethod"];
            /** @description Plot area in hectares, for polygons only. */
            area_ha: number | null;
            actor?: components["schemas"]["ActorResource"];
            /** Format: date-time */
            created_at: string | null;
        };
        /** PhoneCodeResource */
        PhoneCodeResource: {
            expires_in: string;
        };
        /** ProfileCollection */
        ProfileCollection: components["schemas"]["ProfileResource"][];
        /** ProfileResource */
        ProfileResource: {
            slug: string;
            name: string;
            /** @enum {string} */
            status: "planned" | "enabled" | "available";
            status_label: string;
            version_label: string;
            description: string;
            latest_version_id: string | null;
        };
        /** ProfileVersionResource */
        ProfileVersionResource: {
            id: string;
            slug: string;
            name: string;
            version: string;
            /** @enum {string} */
            status: "published" | "draft";
            /** Format: date-time */
            published_at: string;
            locked: boolean;
            contract: {
                identity: string;
                minimum_data: string;
                rules: string[];
                output: string;
                submission: string;
                sources?: {
                    [key: string]: string;
                };
                advisor_review?: string[];
            };
        };
        /** PublicCrateResource */
        PublicCrateResource: {
            code: string;
            traced: boolean;
            facts: {
                label: string;
                value: string;
            }[];
            journey: {
                stage: string;
                title: string;
                detail: string;
                current: boolean;
            }[];
            privacy_note: string;
        };
        /** RegistrationStatusResource */
        RegistrationStatusResource: {
            open: boolean;
        };
        /**
         * RunStatus
         * @enum {string}
         */
        RunStatus: "met" | "gaps";
        /** SiteCollection */
        SiteCollection: components["schemas"]["SiteResource"][];
        /**
         * SiteKind
         * @enum {string}
         */
        SiteKind: "farm" | "collection_point" | "cold_room" | "depot" | "office";
        /** SiteResource */
        SiteResource: {
            id: string;
            code: string;
            name: string;
            kind: components["schemas"]["SiteKind"];
        };
        /** StoreActorRequest */
        StoreActorRequest: {
            type: components["schemas"]["ActorType"];
            roles?: components["schemas"]["ActorType"][];
            legal_name: string;
            phone?: string | null;
            documents?: {
                kind: string;
                number: string;
            }[] | null;
            /** Format: uuid */
            site_id?: string | null;
            user_id?: number | null;
        };
        /** StoreAttachmentRequest */
        StoreAttachmentRequest: {
            /**
             * Format: binary
             * @description Maximum file size: 10240 kilobytes.
             */
            file: string;
            /**
             * Format: uuid
             * @description Client-generated UUID, so a retried upload is stored once.
             */
            id?: string | null;
            /**
             * Format: uuid
             * @description The event this photo or document belongs to. It may not have synced yet.
             */
            event_id?: string | null;
        };
        /** StoreDictionaryKeyRequest */
        StoreDictionaryKeyRequest: {
            key: string;
            label: string;
            group?: string;
            value_type: components["schemas"]["ValueType"];
            unit?: string | null;
            options?: string[];
            subjects: components["schemas"]["FactSubject"][];
            help?: string | null;
        };
        /**
         * StoreEventRequest
         * @description An event envelope. The full shape is checked against the published JSON Schemas
         *     (`/schemas/events/envelope.v1.json` and the payload schema of its type).
         */
        StoreEventRequest: {
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            type: "origin.registered" | "production.recorded" | "harvest.collected" | "lot.received" | "storage.recorded" | "lot.graded" | "crates.packed" | "labels.printed" | "dispatch.sent" | "crate.assigned" | "entry.corrected";
            stage: string;
            schema_version: number;
            /** Format: date-time */
            occurred_at: string;
            site_id?: string | null;
            batch_refs?: string[];
            /** Format: uuid */
            supersedes?: string | null;
            payload: string[];
        };
        /** StoreFactRequest */
        StoreFactRequest: {
            subject_type: components["schemas"]["FactSubject"];
            /** Format: uuid */
            subject_id: string;
            key: string;
            value: string;
            unit?: string | null;
            /** Format: uuid */
            evidence_id?: string | null;
        };
        /** StoreMemberRequest */
        StoreMemberRequest: {
            /** Format: email */
            email?: string | null;
            phone?: string | null;
            firstname: string;
            lastname?: string | null;
            access_level: components["schemas"]["AccessLevel"];
        };
        /** StoreOriginRequest */
        StoreOriginRequest: {
            /** Format: uuid */
            actor_id: string;
            /** Format: uuid */
            site_id?: string | null;
            name: string;
            kind: components["schemas"]["OriginKind"];
            geometry: {
                /** @enum {string} */
                type: "Point" | "Polygon";
                coordinates: string[];
            };
            accuracy_m?: number | null;
            capture_method: components["schemas"]["CaptureMethod"];
        };
        /** StoreSiteRequest */
        StoreSiteRequest: {
            name: string;
            kind: components["schemas"]["SiteKind"];
        };
        /** SyncResultResource */
        SyncResultResource: {
            results: string;
        };
        /** TenantResource */
        TenantResource: {
            id: string;
            name: string;
            slug: string;
            status: components["schemas"]["TenantStatus"];
            commodity: string | null;
            /** @description Name of the destination profile this workspace checks batches against. */
            active_profile: string | null;
        };
        /**
         * TenantStatus
         * @enum {string}
         */
        TenantStatus: "active" | "suspended";
        /**
         * TraceDirection
         * @enum {string}
         */
        TraceDirection: "backward" | "forward";
        /** TraceEventCollection */
        TraceEventCollection: components["schemas"]["TraceEventResource"][];
        /** TraceEventResource */
        TraceEventResource: {
            id: string;
            type: string;
            stage: string;
            summary: string;
            status: string;
            batch_code: string;
            /** Format: date-time */
            occurred_at: string;
            /** Format: date-time */
            recorded_at: string;
            /** Format: date-time */
            synced_at: string | null;
            recorded_offline: boolean;
            in_progress: boolean;
        };
        /** TraceStepCollection */
        TraceStepCollection: components["schemas"]["TraceStepResource"][];
        /** TraceStepResource */
        TraceStepResource: {
            code: string;
            kind: components["schemas"]["BatchKind"];
            stage: string;
            quantity: number;
            unit: string;
            grade: string | null;
            origin_id: string | null;
            /** Format: date-time */
            produced_at: string;
            /** @description Links between the traced batch and this one. */
            depth: number;
            /** @description Fraction of the traced batch this batch accounts for (backward) or received (forward), 0 to 1. */
            share: number;
        };
        /** UpdateActorRequest */
        UpdateActorRequest: {
            roles?: components["schemas"]["ActorType"][];
            verification_status?: components["schemas"]["VerificationStatus"];
            /** Format: uuid */
            site_id?: string | null;
            discloses_name_publicly?: boolean;
        };
        /** UserCollection */
        UserCollection: components["schemas"]["UserResource"][];
        /** UserResource */
        UserResource: {
            id: number;
            name: string;
            initials: string;
            /** @enum {string|null} */
            access_level: "producer" | "client_admin" | "buyer_auditor" | "operator" | null;
            tenant: components["schemas"]["TenantResource"] | null;
            username: string;
            firstname: string;
            lastname: string | null;
            image: string;
            email: string;
            phone: string | null;
            address: string | null;
            country: string | null;
            state: string | null;
            city: string | null;
            /** Format: date-time */
            email_verified_at: string | null;
            /** Format: date-time */
            phone_verified_at: string | null;
            /** Format: date-time */
            deleting_at?: string;
            /** Format: date-time */
            last_attempt: string | null;
            /** @description Whether the user may change platform settings and manage all accounts. */
            platform_admin?: boolean;
            roles?: {
                relations: [
                    "roles"
                ];
            }[];
            permissions?: unknown[];
            user_data: string | null;
            access_data: string | null;
        };
        /** ValidationRunResource */
        ValidationRunResource: {
            id: string;
            batch_code: string;
            profile_version: {
                id: string;
                slug: string;
                name: string;
                version: string;
            };
            status: components["schemas"]["RunStatus"];
            met: number;
            total: number;
            headline: string;
            summary: string;
            /** Format: date-time */
            checked_at: string;
            snapshot_hash: string;
            requirements: {
                key: string;
                title: string;
                scope: string;
                /** @enum {string} */
                result: "met" | "gap";
                subject: string | null;
                fix: string | null;
                gap_label: string | null;
            }[];
            blocking_subject: {
                /** @enum {string} */
                kind: "actor" | "origin";
                ref: string;
                label: string;
            } | null;
        };
        /**
         * ValueType
         * @enum {string}
         */
        ValueType: "string" | "number" | "integer" | "boolean" | "date" | "enum" | "file";
        /**
         * VerificationStatus
         * @enum {string}
         */
        VerificationStatus: "unverified" | "verified" | "rejected";
    };
    responses: {
        /** @description Unauthenticated */
        AuthenticationException: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @description Error overview. */
                    message: string;
                };
            };
        };
        /** @description Validation error */
        ValidationException: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @description Errors overview. */
                    message: string;
                    /** @description A detailed description of each field that failed validation. */
                    errors: {
                        [key: string]: string[];
                    };
                };
            };
        };
        /** @description Not found */
        ModelNotFoundException: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @description Error overview. */
                    message: string;
                };
            };
        };
        /** @description Not found */
        NotFoundHttpException: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @description Error overview. */
                    message: string;
                };
            };
        };
    };
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    "access-logs.index": {
        parameters: {
            query?: {
                channel?: components["schemas"]["AccessChannel"] | null;
                decision?: "allowed" | "denied" | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `AccessLogResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["AccessLogCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "update.profile.picture": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /**
                     * Format: binary
                     * @description Maximum file size: 1024 kilobytes.
                     */
                    image: string;
                };
            };
        };
        responses: {
            /** @description `UserResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "update.password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    current_password: string;
                    new_password: string;
                    new_password_confirmation: string;
                };
            };
        };
        responses: {
            /** @description `UserResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    index: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `UserResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                identifier: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    otp: string;
                };
            };
        };
        responses: {
            /** @description `UserResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                        image: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    destroy: {
        parameters: {
            query: {
                reason: string;
            };
            header?: never;
            path: {
                identifier: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `MessageResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["MessageResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "actors.summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `ActorSummaryResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["ActorSummaryResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "actors.index": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `ActorResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["ActorCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "actors.store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StoreActorRequest"];
            };
        };
        responses: {
            /** @description `ActorResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["ActorResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "actors.show": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The actor ID */
                actor: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `ActorResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["ActorResource"] & Record<string, never>;
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
        };
    };
    "actors.update": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The actor ID */
                actor: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["UpdateActorRequest"];
            };
        };
        responses: {
            /** @description `ActorResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["ActorResource"] & Record<string, never>;
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "attachments.index": {
        parameters: {
            query?: {
                event_id?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `AttachmentResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["AttachmentCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "attachments.store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["StoreAttachmentRequest"];
            };
        };
        responses: {
            /** @description `AttachmentResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["AttachmentResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "attachments.show": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The attachment ID */
                attachment: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `AttachmentResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["AttachmentResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
        };
    };
    "attachments.download": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The attachment ID */
                attachment: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "Transfer-Encoding": "chunked";
                    [name: string]: unknown;
                };
                content: {
                    "application/octet-stream": string;
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
        };
    };
    login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            /** @description `AuthSessionResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["AuthSessionResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            422: components["responses"]["ValidationException"];
        };
    };
    "auth.me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `UserResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "auth.logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `MessageResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["MessageResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "authenticated.devices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `DeviceTokenCollection` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["DeviceTokenCollection"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "devices.logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    token_ids: string[];
                };
            };
        };
        responses: {
            /** @description `MessageResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["MessageResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `MessageResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["MessageResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "batches.index": {
        parameters: {
            query?: {
                kind?: components["schemas"]["BatchKind"] | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `BatchResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["BatchCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "batches.show": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The batch code */
                batch: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `BatchResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["BatchResource"] & Record<string, never>;
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
        };
    };
    "batches.events": {
        parameters: {
            query?: {
                scope?: "lineage" | "own" | null;
            };
            header?: never;
            path: {
                /** @description The batch code */
                batch: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `TraceEventResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["TraceEventCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "batches.genealogy": {
        parameters: {
            query?: {
                view?: "full" | "buyer" | null;
            };
            header?: never;
            path: {
                /** @description The batch code */
                batch: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `GenealogyResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["GenealogyResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "batches.trace": {
        parameters: {
            query?: {
                direction?: components["schemas"]["TraceDirection"] | null;
                page?: number;
            };
            header?: never;
            path: {
                /** @description The batch code */
                batch: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `TraceStepResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["TraceStepCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "commodities.index": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `CommodityTypeResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["CommodityTypeCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "configurations.index": {
        parameters: {
            query?: {
                group?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `ConfigurationResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["ConfigurationResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "configurations.store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    registration_open?: boolean | null;
                    field_download_limit?: number | null;
                    query_timeout?: number | null;
                    ops_alert_emails?: string | null;
                    ops_alert_phones?: string | null;
                    /** @default false */
                    group?: boolean;
                };
            };
        };
        responses: {
            /** @description `ConfigurationResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["ConfigurationResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                        config: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "configurations.show": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string | number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `ConfigurationResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["ConfigurationResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    dashboard: {
        parameters: {
            query?: {
                week?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `DashboardResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["DashboardResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "data-dictionary.index": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `DictionaryKeyResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["DictionaryKeyCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "data-dictionary.store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StoreDictionaryKeyRequest"];
            };
        };
        responses: {
            /** @description `DictionaryKeyResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["DictionaryKeyResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "documents.index": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `DocumentListResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["DocumentCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "documents.store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: uuid */
                    validation_run_id: string;
                };
            };
        };
        responses: {
            /** @description `DocumentResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["DocumentResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "documents.show": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The document ID */
                document: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `DocumentResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["DocumentResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
        };
    };
    "documents.download": {
        parameters: {
            query?: {
                format?: string | null;
            };
            header?: never;
            path: {
                /** @description The document ID */
                document: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "Content-Disposition"?: string;
                    "X-Content-Hash"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": string;
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "events.index": {
        parameters: {
            query?: {
                current?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `EventResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["EventCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "events.store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StoreEventRequest"];
            };
        };
        responses: {
            /** @description `EventResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["EventResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "events.show": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The event ID */
                event: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `EventResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["EventResource"] & Record<string, never>;
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
        };
    };
    "schemas.events.index": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `EventSchemaCollection` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["EventSchemaCollection"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                        envelope_url: string;
                        common_url: string;
                    };
                };
            };
        };
    };
    "schemas.events.example": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                type: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": string;
                };
            };
            /** @description An error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /**
                         * @description Error overview.
                         * @example
                         */
                        message: string;
                    };
                };
            };
        };
    };
    "schemas.events.show": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                file: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/schema+json": string;
                };
            };
            /** @description An error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /**
                         * @description Error overview.
                         * @example
                         */
                        message: string;
                    };
                };
            };
        };
    };
    "facts.index": {
        parameters: {
            query: {
                subject_type: components["schemas"]["FactSubject"];
                subject_id: string;
                current?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `FactResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["FactCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            /** @description Access denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
            422: components["responses"]["ValidationException"];
        };
    };
    "facts.store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StoreFactRequest"];
            };
        };
        responses: {
            /** @description `FactResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["FactResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "label-codes.reserve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    count: number;
                    printer?: string | null;
                };
            };
        };
        responses: {
            /** @description `LabelRangeResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["LabelRangeResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "members.index": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `MemberResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["MemberCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "members.store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StoreMemberRequest"];
            };
        };
        responses: {
            /** @description `MemberResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["MemberResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "members.destroy": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The user ID */
                user: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `MessageResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["MessageResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
        };
    };
    "members.update": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The user ID */
                user: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    access_level: components["schemas"]["AccessLevel"];
                };
            };
        };
        responses: {
            /** @description `MemberResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["MemberResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "password.code.check": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    code: string;
                };
            };
        };
        responses: {
            /** @description `MessageResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["MessageResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "password.update": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    code: string;
                    password: string;
                    password_confirmation: string;
                };
            };
        };
        responses: {
            /** @description `MessageResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["MessageResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "notifications.index": {
        parameters: {
            query?: {
                limit?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `NotificationResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["NotificationCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                        stats: {
                            read: number;
                            unread: number;
                            important: number;
                        };
                        important: components["schemas"]["NotificationCollection"];
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "notifications.destroy": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `MessageResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["MessageResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "templates.index": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `NotificationTemplateCollection` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["NotificationTemplateCollection"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "templates.show": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The template ID */
                template: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `NotificationTemplateResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["NotificationTemplateResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
        };
    };
    "templates.update": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The template ID */
                template: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    /** @default false */
                    active?: boolean;
                };
            };
        };
        responses: {
            /** @description `NotificationTemplateResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["NotificationTemplateResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
        };
    };
    "templates.destroy": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The template ID */
                template: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `NotificationTemplateResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["NotificationTemplateResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
        };
    };
    "origins.index": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `OriginResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["OriginCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "origins.store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StoreOriginRequest"];
            };
        };
        responses: {
            /** @description `OriginResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["OriginResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "origins.show": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The origin ID */
                origin: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `OriginResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["OriginResource"] & Record<string, never>;
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
        };
    };
    "password.email": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: email */
                    email: string;
                };
            };
        };
        responses: {
            /** @description `MessageResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["MessageResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "auth.otp.request": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    phone: string;
                };
            };
        };
        responses: {
            /** @description `PhoneCodeResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["PhoneCodeResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "auth.otp.verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    phone: string;
                    code: string;
                    device_name: string;
                };
            };
        };
        responses: {
            /** @description `AuthSessionResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["AuthSessionResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "profiles.index": {
        parameters: {
            query?: {
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `ProfileResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["ProfileCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "profile-versions.show": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The profile version ID */
                profileVersion: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `ProfileVersionResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["ProfileVersionResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
        };
    };
    "public.crates.show": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                code: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `PublicCrateResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["PublicCrateResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            404: components["responses"]["NotFoundHttpException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "register.status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `RegistrationStatusResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["RegistrationStatusResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
        };
    };
    register: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    name?: string;
                    /** Format: email */
                    email?: string;
                    phone?: string;
                    password: string;
                    firstname?: string | null;
                    lastname?: string | null;
                    password_confirmation: string;
                };
            };
        };
        responses: {
            /** @description `UserResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserResource"];
                        status: string;
                        status_code: number;
                        message: string;
                    };
                };
            };
            /** @description Access denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "register.preflight": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                token: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `UserResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserResource"];
                        status: string;
                        status_code: number;
                        message: string;
                    };
                };
            };
        };
    };
    "sites.index": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `SiteResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["SiteCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "sites.store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StoreSiteRequest"];
            };
        };
        responses: {
            /** @description `SiteResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["SiteResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "sync.bootstrap": {
        parameters: {
            query?: {
                since?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `FieldBootstrapResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["FieldBootstrapResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "events.sync": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    device_id: string;
                    queued?: number | null;
                    events: {
                        /** Format: uuid */
                        id: string;
                    }[];
                };
            };
        };
        responses: {
            /** @description `SyncResultResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["SyncResultResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "users.index": {
        parameters: {
            query?: {
                type?: string;
                search?: string;
                limit?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `UserResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "users.store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    image?: string | null;
                    name?: string;
                    /** Format: email */
                    email?: string;
                    phone?: string;
                    password: string;
                    firstname?: string | null;
                    laststname?: string | null;
                    /** @enum {string|null} */
                    type?: "user" | "admin" | "..." | null;
                    password_confirmation: string;
                };
            };
        };
        responses: {
            /** @description `UserResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "users.show": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The user ID */
                user: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `UserResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
        };
    };
    "users.update": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The user ID */
                user: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    image?: string | null;
                    name?: string;
                    /** Format: email */
                    email?: string;
                    phone?: string;
                    password?: string | null;
                    firstname?: string | null;
                    laststname?: string | null;
                    /** @enum {string|null} */
                    type?: "user" | "admin" | "..." | null;
                    roles?: ("super-admin" | "admin" | "manager" | "support" | "user")[];
                    permissions?: ("dashboard" | "transactions" | "manage-users" | "manage-admins" | "configuration" | "manage-configuration" | "users.user" | "users.list" | "users.create" | "users.update" | "users.delete" | "notifications-temps")[];
                    password_confirmation?: string | null;
                };
            };
        };
        responses: {
            /** @description `UserResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "users.destroy": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The user ID */
                user: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `MessageResource` */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["MessageResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            404: components["responses"]["ModelNotFoundException"];
        };
    };
    "validation-runs.store": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    batch_code: string;
                    /** Format: uuid */
                    profile_version_id: string;
                };
            };
        };
        responses: {
            /** @description `ValidationRunResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["ValidationRunResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "validation-runs.latest": {
        parameters: {
            query: {
                batch_code: string;
                profile_version_id: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `ValidationRunResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["ValidationRunResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            /** @description An error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /**
                         * @description Error overview.
                         * @example No validation run for this batch.
                         */
                        message: string;
                    };
                };
            };
            422: components["responses"]["ValidationException"];
        };
    };
    "validation-runs.lots": {
        parameters: {
            query?: {
                profile_version_id?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated set of `LotValidationResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["LotValidationCollection"];
                        links: {
                            first: string | null;
                            last: string | null;
                            prev: string | null;
                            next: string | null;
                        };
                        meta: {
                            to: number | null;
                            from: number | null;
                            total: number;
                            per_page: number;
                            last_page: number;
                            current_page: number;
                        };
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
        };
    };
    "verification.show": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description **Optional** */
                type: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `UserResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                        reboot: boolean;
                        time_left: string;
                        try_at: string;
                        verified: boolean;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
        };
    };
    "verification.update": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description **Optional** */
                type: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    code: string;
                };
            };
        };
        responses: {
            /** @description `UserResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                        reboot: boolean;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            422: components["responses"]["ValidationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
    "verification.store": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description **Optional** */
                type: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description `UserResource` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                        reboot: boolean;
                    };
                };
            };
            /** @description `UserResource` */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["UserResource"];
                        /** @constant */
                        status: "success";
                        status_code: number;
                        message: string;
                        time_left: string;
                        try_at: string;
                    };
                };
            };
            401: components["responses"]["AuthenticationException"];
            /** @description Too many requests */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Error overview. */
                        message: string;
                    };
                };
            };
        };
    };
}
