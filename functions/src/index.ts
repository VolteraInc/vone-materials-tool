import { onCall, HttpsError } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { Octokit } from "@octokit/rest";

const GITHUB_TOKEN = defineSecret("GITHUB_TOKEN");

const OWNER = "VolteraInc";
const REPO = "ink-database";
const BASE_BRANCH = "master";
const ALLOWED_DOMAIN = "voltera.io";

const SAFE_NAME = /^[A-Za-z0-9._-]+$/;

// type -> repo directory
const TYPE_DIRS: Record<string, { dir: string; noun: string }> = {
    "Conductive Ink": { dir: "inks", noun: "ink" },
    "Flexible Conductive Ink": { dir: "inks", noun: "ink" },
    "Experimental Ink": { dir: "inks", noun: "ink" },
    "Solder Paste": { dir: "pastes", noun: "paste" },
    "Sn63 Solder Paste": { dir: "pastes", noun: "paste" },
};

export const createPullRequest = onCall({ secrets: [GITHUB_TOKEN] }, async (req) => {
    if (!req.auth) throw new HttpsError("unauthenticated", "Sign in required");

    const token = req.auth.token;
    const email = token.email?.toLowerCase();
    const allowed =
        !!email &&
        email.endsWith(`@${ALLOWED_DOMAIN}`) &&
        token.email_verified === true &&
        token.firebase.sign_in_provider === "google.com";
    if (!allowed) {
        throw new HttpsError("permission-denied", `Only verified @${ALLOWED_DOMAIN} Google accounts can do this`);
    }

    const data = req.data?.json;
    if (typeof data !== "object" || data === null) {
        throw new HttpsError("invalid-argument", "json object required");
    }

    const { name, type } = data;
    if (typeof name !== "string" || !SAFE_NAME.test(name)) {
        throw new HttpsError("invalid-argument", "needs a valid name (letters, numbers, . _ -)");
    }
    const target = typeof type === "string" ? TYPE_DIRS[type] : undefined;
    if (!target) {
        throw new HttpsError("invalid-argument", `Unknown type "${String(type)}"`);
    }

    const { dir, noun } = target;
    const filePath = `${dir}/${name}.json`;
    const octokit = new Octokit({ auth: GITHUB_TOKEN.value() });
    const branch = `${noun}-${name}-${Date.now()}`;

    try {
        // 1. branch off the base
        const { data: ref } = await octokit.git.getRef({
            owner: OWNER, repo: REPO, ref: `heads/${BASE_BRANCH}`,
        });
        await octokit.git.createRef({
            owner: OWNER, repo: REPO, ref: `refs/heads/${branch}`, sha: ref.object.sha,
        });

        // 2. existing file sha (update) or none (new)
        let sha: string | undefined;
        try {
            const { data: existing } = await octokit.repos.getContent({
                owner: OWNER, repo: REPO, path: filePath, ref: BASE_BRANCH,
            });
            if (!Array.isArray(existing) && "sha" in existing) sha = existing.sha;
        } catch (e: any) {
            if (e.status !== 404) throw e;
        }
        const verb = sha ? "Update" : "Add";

        // 3. commit
        await octokit.repos.createOrUpdateFileContents({
            owner: OWNER, repo: REPO, path: filePath, branch, sha,
            message: `${verb} ${noun} ${name} (by ${email})`,
            content: Buffer.from(JSON.stringify(data, null, 2) + "\n").toString("base64"),
        });

        // 4. open the PR
        const { data: pr } = await octokit.pulls.create({
            owner: OWNER, repo: REPO, head: branch, base: BASE_BRANCH,
            title: `${verb} ${noun} ${name}`,
            body: `Requested by ${email} from the web app.\n\nFile: \`${filePath}\``,
        });

        return { url: pr.html_url };
    } catch (e: any) {
        console.error("createPullRequest failed", e?.status, e?.message, e?.response?.data);
        if (e instanceof HttpsError) throw e;
        throw new HttpsError("internal", `GitHub error${e?.status ? ` ${e.status}` : ""}: ${e?.message ?? "unknown"}`);
    }
});