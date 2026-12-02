# V-One Materials Tool

*A plain-language guide for adding, updating and monitoring ink and solder paste records. Last updated December 2, 2026.*

## Contents

1. [What this tool is for](#1-what-this-tool-is-for)
2. [Before you start](#2-before-you-start)
3. [Signing in](#3-signing-in)
4. [Finding your way around](#4-finding-your-way-around)
5. [Check the Dashboard](#5-process-check-the-dashboard)
6. [Browse the Ink Database](#6-process-browse-the-ink-database)
7. [Add a new material](#7-process-add-a-new-material)
8. [Edit an existing material](#8-process-edit-an-existing-material)
9. [The form](#9-the-form)
10. [Saving your work](#10-saving-your-work)
11. [Closing the panel](#11-closing-the-panel)
12. [Quick reference](#12-quick-reference)
13. [Troubleshooting](#13-troubleshooting)
14. [Good to know](#14-good-to-know)
15. [Getting help](#15-getting-help)

---

## 1. What this tool is for

The V-One Materials Tool is a web app for managing the list of inks and solder pastes used with V-One. With it you can:

- **See** every material in the Ink Database and check which ones are expired or about to expire.
- **Add** a new ink or paste, starting from a ready-made template.
- **Edit** an existing material.
- **Send your change for review** so it can be approved and added to the official database.

The official database lives in a shared online repository called *ink-database* (on GitHub). The tool reads from it, and it never changes the official records directly. Every change goes through a review step first.

## 2. Before you start

| You need | Details |
|---|---|
| A web browser | Use the link provided by your team. |
| A Google account | You sign in with Google. No separate password is needed. |
| A Voltera work account | To send changes for review you must sign in with your verified **@voltera.io** Google account. Other accounts can look around but cannot submit changes. |

## 3. Signing in

1. Open the tool. If you are not signed in, you will see the **Welcome back** screen.
2. Click **Sign in with Google**.
3. Choose your **@voltera.io** account in the pop-up window.
4. You will land on the **Dashboard**.

> **Tip:** If you close the pop-up without choosing an account, nothing happens. Just click the button again.

## 4. Finding your way around

The menu on the left has the main pages:

- **DASHBOARD** – a summary of the whole database.
- **V-ONE** – the full list of materials, where you add and edit.

Use the toggle in the header to open or collapse the menu.

## 5. Process: Check the Dashboard

The Dashboard gives a quick health check of the database.

| Item | What it tells you |
|---|---|
| **Total inks** | How many materials are in the database. |
| **Expired** | Materials past their expiration date. |
| **Expiring in 90 days** | Materials that will expire within the next three months. |
| **Unknown expiry** | Materials with no expiration date on record. |
| **Expiry status** bar | The same numbers as one colour-coded bar. Hover to see details. |
| **Inks by type / by material** | Bar charts showing how materials are split up. |
| **Next to expire** | The materials closest to their expiration date. |

## 6. Process: Browse the Ink Database

1. Click **V-ONE** in the left menu.
2. Wait for the list to load (you will see *Loading…*).
3. Read the table. Each row is one material, with its **Name**, **Ink type**, **Material** and **Expiry date**. Expired dates are highlighted.
4. To re-order the list, click a column heading. Click again to reverse the order. By default the list is sorted by expiry date.
5. Use the controls at the bottom to move between pages or change how many rows show per page (10, 25, 50 or 100).

## 7. Process: Add a new material

1. On the **V-ONE** page, click **New Ink** (top right).
2. Choose a template from the **Create from template** menu. Pick the one closest to what you are adding:
   - CONDUCTOR, CONDUCTOR 2, 3 or 4
   - FLEX CONDUCTOR
   - SOLDER PASTE and SOLDER PASTE T5
   - Sn63 SOLDER PASTE and Sn63 SOLDER PASTE T5
3. A **New Material** panel slides in from the right, pre-filled with the template's values.
4. Fill in or change the details (see [The form](#9-the-form)).
5. Choose how to finish (see [Saving your work](#10-saving-your-work)).

## 8. Process: Edit an existing material

1. On the **V-ONE** page, click the row you want to change.
2. The **Details** panel opens on the right.
3. Change what you need.
4. Choose how to finish (see [Saving your work](#10-saving-your-work)).

> **Important:** The Material Type cannot be changed on an existing material. If it is wrong, create a new material from the correct template instead.

## 9. The form

| Field | What to enter | Rules |
|---|---|---|
| **Name** | The material's name. | Required. Use only letters, numbers, full stops (.), underscores (_) and hyphens (-). **No spaces.** The name becomes the file name. |
| **Material Type** | Set by the template. | Locked. Cannot be edited. |
| **Expiration Date** | Pick a date from the calendar. | Required, unless the date is recorded as *unknown*. |
| **Description** | A short description of the material. | Required. |
| **Ink settings** | The technical settings (the lower part of the form). | Adjust only if you know the correct values. |

If a required field is empty, the form will ask you to fill it in before it continues.

## 10. Saving your work

At the bottom of the panel there are two buttons.

### Option A: Create pull request (recommended)

Use this to submit your new or edited material for review.

1. Click **Create pull request**.
2. Wait a few seconds. Buttons are disabled while it works.
3. A green message says **Pull request created**. Click **View on GitHub** to open it.
4. Share the link with Noah, the repository owner, who reviews and approves changes.

**What happens behind the scenes:** the tool saves your material as a file in the correct folder (*inks* or *pastes*) on a separate copy of the database and opens a review request that records your email address. If a material with the same name already exists, the request is labelled **Update**. Otherwise it is labelled **Add**.

**Your change is not live yet.** It appears in the tool only after it has been approved and merged.

### Option B: Download JSON

Use this if you only need a copy of the material file, for example to test it or send it to someone. The file is saved to your computer as **name.json**. This does **not** change the database.

## 11. Closing the panel

- Closing the panel on an **existing** material simply closes it.
- Closing a **new** material shows **Discard new ink?** Choose **Keep editing** to go back, or **Discard** to throw away your work.

## 12. Quick reference

| I want to… | Do this |
|---|---|
| Check what is expiring | Dashboard → *Expiring in 90 days* and *Next to expire* |
| Find a material | V-ONE → click column headings to sort |
| Add a material | V-ONE → **New Ink** → pick template → fill in → **Create pull request** |
| Change a material | V-ONE → click the row → edit → **Create pull request** |
| Get a copy of a material file | Open the material → **Download JSON** |

## 13. Troubleshooting

| What you see | What to do |
|---|---|
| *Sign-in failed. Please try again.* | Click **Sign in with Google** again and make sure pop-ups are allowed. |
| *Only verified @voltera.io Google accounts can do this* | Sign out and sign back in with your Voltera work account. |
| *needs a valid name* | Remove spaces and special characters from the **Name** field. |
| *Failed to fetch material lists* or an empty list | Refresh the page. If it keeps happening, contact Noah. The list may be temporarily unavailable. |
| *GitHub error…* after clicking Create pull request | Try once more. If it fails again, copy the message and send it to Noah. |
| My change is not showing in the list | It has not been approved and merged yet. Check the review request using the **View on GitHub** link. |

## 14. Good to know

- Every submission is tied to your email address, so please only submit your own changes.
- Submitting the same name again updates that material rather than creating a duplicate.
- Materials cannot be deleted from this tool.
- Some planned features, such as an Account page and a forgot-password link, are not available yet.

## 15. Getting help

For access problems, errors that keep happening, or questions about approving changes, contact **Noah Schofield**, owner of the V-One Materials Tool repository.
