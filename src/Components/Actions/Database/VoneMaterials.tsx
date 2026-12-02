import { useEffect, useState } from "react";
import { standardOrder, Ink } from "@volterainc/utils-ink";
import { Spinner } from "@volterainc/ui-core";
import { SelectInkButton } from "@volterainc/ui-ink";
const API = {
  ink: "https://api.github.com/repos/VolteraInc/ink-database/contents/inks",
  paste:
    "https://api.github.com/repos/VolteraInc/ink-database/contents/pastes",
};

//number of ink per type to display
const displayLength = 4;

const getInkKey = (type: string, ink: any, index: number) =>
  `${type}-${ink.id || ink.name || index}`;

// Errors are deliberately not caught here: a failed material must reject so the
// caller surfaces a load error instead of publishing an undefined entry.
async function fetchInk(inkAddress: string) {
  const response = await fetch(inkAddress);
  if (!response.ok) {
    throw new Error(`Failed to fetch material (${response.status}): ${inkAddress}`);
  }
  return response.json();
}
export function FetchMaterials_Vone() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false; // don't set state if the page unmounts mid-fetch

    async function fetchAPI() {
      try {
        const [resInk, resPaste] = await Promise.all([fetch(API.ink), fetch(API.paste)]);
        if (!resInk.ok || !resPaste.ok) throw new Error("Failed to fetch material lists");

        const [dbInk, dbPaste] = await Promise.all([resInk.json(), resPaste.json()]);

        const items = await Promise.all(
          [...dbInk, ...dbPaste].map((item: any) => fetchInk(item.download_url))
        );

        if (!cancelled) setData(items);
      } catch (err: any) {
        console.error(err);
        if (!cancelled) setError(err?.message ?? "Failed to load materials");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchAPI();
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading, error };
}

const DisplayMaterials = ({ parentCallback }: any) => {
  const { data, loading, error } = FetchMaterials_Vone();
  const [selectedInkKey, setSelectedInkKey] = useState<string | null>(null);
  const handleOnclick = (selectedInk: any, inkKey: string) => {
    parentCallback(selectedInk);
    setSelectedInkKey(inkKey);
  }

  return (
    <ul>
      {loading ? (
        <Spinner label="Loading materials" />
      ) : error ? (
        <p>{error}</p>
      ) : (
        <div className="list-inks">
          {standardOrder(data).map((typeInks) => {
            const type = typeInks[0].type;
            return (
              <div key={type} className="ink-selection-list">
                <h4 className="ink-header">{type}</h4>
                <div className="ink-selection-buttons">
                  {typeInks.slice(0, displayLength).map((inks, inkIndex) => {
                    const inkKey = getInkKey(type, inks, inkIndex);
                    const isSelected = selectedInkKey === inkKey;
                    return (
                      <div key={inkKey} className={`ink-button-wrapper${isSelected ? " selected" : ""}`}>
                        <SelectInkButton
                          ink={new Ink(inks)}
                          disabled={false}
                          checked={isSelected}
                          indicator={"check"}
                          onClick={() => handleOnclick(inks, inkKey)}
                        />
                        {isSelected && <div className="selected-ink-check" aria-label="Selected ink"></div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ul>
  );
};
export default DisplayMaterials;
