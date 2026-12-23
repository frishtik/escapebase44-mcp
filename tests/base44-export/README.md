# Does a Base44 ZIP include agents, connectors and login settings?

One of our Base44 apps had ten connector files in its ZIP. **Two of the ten connections had expired.** We could tell which two only when we checked the app on Base44.

We build EscapeBase44. On December 23, 2026, we exported six of our own test apps from one workspace. We chose apps with different features so we could compare the contents of each ZIP with what was actually in the app.

| What we checked | In the Base44 apps | In the six ZIPs |
| --- | --- | --- |
| Agents | 13 agents across two apps | All 13 names and instructions matched exactly. |
| Connectors | One app had 8 active connections and 2 expired ones. | All 10 files contained just the connector type and a list of permissions. |
| Sign-in methods | Each app had two methods enabled. | None had the usual login settings file. |
| Tables | 28 table definitions | All 28 table names and their field names matched. No ZIP contained a CSV. |

## How can two expired connections look fine in the ZIP?

A [connector file](https://docs.base44.com/developers/skills/base44-cli/references/connectors-create) says which service your app uses and what it asks permission to do. All ten files had the same two fields, `type` and `scopes`. We matched each type to the [connection status](https://docs.base44.com/api-reference/list-connector-connections) Base44 reports separately.

Say your booking app adds appointments to Google Calendar. Make a test booking on the original site and look for it in reception's calendar. Then do the same on the new site. If even the first booking is missing from the calendar, check the original connection before you move.

## What about the people who already use my app?

**Will people see the same sign-in options?** We couldn't tell from these ZIPs.

Base44 documents a [login settings file](https://docs.base44.com/developers/backend/resources/auth) at `base44/auth/config.jsonc`. None of the six exports had it or specified a different folder. We checked all 82 JSON and JSONC files for the seven sign-in settings on each app. We looked for each key in both snake case and camel case. We found none. An app can still have a sign-in page in its code.

**Will they get their old account back?** [Base44 leaves app users out of the code export](https://docs.base44.com/documentation/building-your-app/developer-tools).

We tested an actual move separately. [A member signed up on the original site after the copy went live](../base44-users-and-files/late-signup.md). After EscapeBase44 brought over the last changes, that member signed in on the new site with the same password and opened the record they had saved on Base44.

## What if my ZIP has a server file?

We exported a full-stack print shop before and after it took orders. Every file matched, including `server.js`. When we ran the ZIP in remote mode, an order we placed on our laptop turned up on Base44.

[See what happened when we migrated the shop with EscapeBase44 and deleted the original app.](../base44-print-shop/README.md)

## How we checked the files

We used Base44's [source export](https://docs.base44.com/api-reference/export-app-source-code) for the main branch of each app. We compared the files with the [saved agents](https://docs.base44.com/api-reference/list-agents), [table definitions](https://docs.base44.com/api-reference/list-entity-schemas) and [app settings](https://docs.base44.com/api-reference/get-app). We compared the agent instructions character for character. For the tables, we compared the names of the fields. We didn't compare field types or permissions.

[See the counts for each app](./results.json). The six exports contained 667 files altogether. The table above describes these apps only. We didn't run the agents, test the connected services, or inspect the separate App Users CSV.
