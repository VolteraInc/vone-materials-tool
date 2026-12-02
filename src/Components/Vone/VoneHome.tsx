import Form from "./forms/mainForm";
import { useState, useEffect } from "react";
import DisplayMaterials from "../Actions/Database/VoneMaterials";
import { Ink } from "@volterainc/utils-ink";
import defaultValue from "./defaultValue";
import "./VoneHome.scss";

const VoneHome: React.FC = () => {
  const [isformReady, setFormReady] = useState(false);
  const [selectedInk, setSelectedInk] = useState<Ink>(new Ink(defaultValue));

  useEffect(() => {
    console.log(selectedInk);
  }, [selectedInk])

  return (
    <>
      {!isformReady ? (
        <div className="select-material-container">
          <div className="header lato-black">
            <h1 className="left">Select Material</h1>
          </div>
          <div className="display-materials">
            <DisplayMaterials
              parentCallback={(ink: any) => setSelectedInk(new Ink(ink))}
            />
            <div className="button-container">
              <button
                className="standard-button"
                hidden={false}
                onClick={() => {
                  setSelectedInk(new Ink(defaultValue));
                  setFormReady(true);
                }}
              >
                New Material
              </button>
              <button
                className="standard-button"
                hidden={selectedInk.name === ""}
                onClick={() => setFormReady(true)}
              >
                Edit <span className="button-tag">{selectedInk.name}</span>
              </button>
              <button
                className="standard-button"
                hidden={selectedInk.material === "" || selectedInk.material === undefined}
                onClick={() => setFormReady(true)}
              >
                New <span className="button-tag">{selectedInk.material}</span>
              </button>
            </div>
          </div>
          <div></div>
        </div>
      ) : (
        <div>
          <Form ink={selectedInk} />
        </div>
      )}
    </>
  );
};

export default VoneHome;
