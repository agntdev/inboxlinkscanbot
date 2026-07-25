# Account Checker Bot — Bot specification

**Archetype:** custom

**Voice:** professional and concise — write every user-facing message, button label, error, and empty state in this voice.

A Telegram bot that processes user-uploaded combo files of Hotmail/Outlook accounts, tests each credential once, detects linked Supercell, Facebook, and Instagram accounts, and categorizes results into three downloadable files (valid-unlinked, valid-linked, two-factor). Results are delivered directly to the owner with strict data retention policies.

> This is the complete contract for the bot. Implement EVERY entry point, flow, feature, integration, and edge case below. The completeness review checks the bot against this document after each build pass.

## Primary audience

- single owner

## Success criteria

- Owner receives three categorized result files after processing a combo file without data retention beyond 24 hours

## Entry points

Every feature must be reachable from the bot's command/button surface (button-first; only /start and /help are slash commands).

- **/start** (command, actor: user, command: /start) — Open the main menu
- **Upload combo** (button, actor: user, callback: upload:start) — Initiate combo file upload
  - inputs: combo_file
  - outputs: confirmation_prompt

## Flows

### main_flow
_Trigger:_ /start

1. Display upload button
2. Process file upload
3. Request confirmation
4. Execute check
5. Generate and deliver results

_Data touched:_ combo_file, account_result, result_bundles

## Data entities

Durable data (must survive a restart) uses the toolkit's persistent store, never in-memory maps.

- **combo_file** _(retention: session)_ — User-uploaded file containing email:password pairs
  - fields: file_id, format, upload_time
- **account_result** _(retention: session)_ — Processed outcome for each tested account
  - fields: email, status, linked_services, two_factor, notes
- **result_bundles** _(retention: persistent)_ — Categorized result files for delivery
  - fields: valid_unlinked, valid_linked, two_factor

## Integrations

- **Telegram** (required) — Bot API messaging and file handling
Call external APIs against their real contract (correct endpoints, ids, params); credentials from env. Do not fake responses.

## Owner controls

- upload_combo
- confirm_run
- cancel_run
- download_results

## Notifications

- Result files sent as private attachments to owner's Telegram chat

## Permissions & privacy

- Access restricted to owner's Telegram account
- Credentials deleted immediately after processing
- Result files auto-deleted after 24 hours

## Edge cases

- Invalid file format uploaded
- Empty combo file
- Excessive accounts triggering rate limits
- 2FA prompts requiring manual intervention

## Required tests

- End-to-end test: Upload → confirmation → processing → result delivery with correct categorization

## Assumptions

- Owner has technical capability to implement login validation logic
- Linked-service detection relies on visible inbox metadata
- 2FA detection via login flow behavior
