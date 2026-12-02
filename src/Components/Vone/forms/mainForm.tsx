import { useState, type FormEvent } from "react";
import { getFunctions, httpsCallable } from "firebase/functions";
import { InkSettingsControl } from "@volterainc/ui-ink";
import { Ink, alterInk } from "@volterainc/utils-ink";
import download from "../../Actions/download";
import { createInkDefinition } from "../hydration";
import { CheckCircleIcon, WarningCircleIcon, ArrowSquareOutIcon, XIcon } from "@phosphor-icons/react";
import FormField from "./FormField";
import "./Inkform.scss";

export interface InkProps {
  ink: Ink;
  onBusyChange?: (busy: boolean) => void;
}

const isUnknownDate = (useBy?: string) =>
  (useBy ?? "").trim().toLowerCase() === "unknown";

const Form: React.FC<InkProps> = ({ ink, onBusyChange }) => {
  const [newInk, setNewInk] = useState<Ink>(ink);
  const [status, setStatus] = useState<{ kind: "error" | "success"; text: string; url?: string } | null>(null);
  const expirationUnknown = isUnknownDate(newInk.useBy);

  // Functional update so rapid edits never act on a stale ink.
  const updateInk = (path: string, value: number | string) =>
    setNewInk((prev) => alterInk(prev, path, value as number));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const action = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    const definition = createInkDefinition(newInk);

    if (action === "pr") {
      setStatus(null);
      onBusyChange?.(true);
      try {
        const create = httpsCallable<{ json: object }, { url: string }>(getFunctions(), "createPullRequest");
        const { data } = await create({ json: definition });
        setStatus({ kind: "success", text: "Pull request created.", url: data.url });
      } catch (err: any) {
        setStatus({ kind: "error", text: err?.message ?? "Failed to create pull request." });
      } finally {
        onBusyChange?.(false);
      }
      return;
    }

    download(JSON.stringify(definition), `${newInk.name}.json`, "text/plain");
  };

  return (
    <>
      <form id="ink-form" className="ink-form__form" onSubmit={handleSubmit}>
        <div className="ink-form__vertical-container">
          {status && (
            <div
              className={`ink-form__status ink-form__status--${status.kind}`}
              role={status.kind === "error" ? "alert" : "status"}
            >
              {status.kind === "success"
                ? <CheckCircleIcon size={20} weight="fill" />
                : <WarningCircleIcon size={20} weight="fill" />}

              <div className="ink-form__status-body">
                <p className="ink-form__status-text">{status.text}</p>
                {status.url && (
                  <a className="ink-form__status-link" href={status.url} target="_blank" rel="noreferrer">
                    View on GitHub <ArrowSquareOutIcon size={14} weight="bold" />
                  </a>
                )}
              </div>

              <button
                type="button"
                className="ink-form__status-close"
                aria-label="Dismiss"
                onClick={() => setStatus(null)}
              >
                <XIcon size={14} weight="bold" />
              </button>
            </div>
          )}
          <FormField label="Name" htmlFor="name">
            <input
              id="name"
              name="name"
              type="text"
              className="form-input"
              required
              value={newInk.name}
              onChange={(e) => updateInk("name", e.target.value)}
            />
          </FormField>

          <FormField label="Material Type" htmlFor="type">
            <input
              id="type"
              name="type"
              type="text"
              className="form-input"
              value={newInk.type}
              disabled
            />
          </FormField>

          <FormField label="Expiration Date" htmlFor="useBy">
            <input
              id="useBy"
              name="useBy"
              type="date"
              className="form-input"
              required={!expirationUnknown}
              value={expirationUnknown ? "" : newInk.useBy}
              onChange={(e) => updateInk("useBy", e.target.value)}
            />
          </FormField>
          {expirationUnknown && (
            <p className="input-notice" role="status">
              No expiration date is available.
            </p>
          )}

          <FormField label="Description" htmlFor="description">
            <textarea
              id="description"
              name="description"
              className="form-input"
              rows={5}
              required
              value={newInk.description}
              onChange={(e) => updateInk("description", e.target.value)}
            />
          </FormField>
        </div>

        <div className="ink-settings">
          <InkSettingsControl
            ink={newInk}
            disabled={false}
            onChange={(_ink, path, value) => updateInk(path, value)}
          />
        </div>
        {/*
        <div className="right-button-container">
          <button type="submit" className="standard-button">
            Download JSON
          </button>
        </div>
        */}
      </form>
    </>
  );
};

export default Form;