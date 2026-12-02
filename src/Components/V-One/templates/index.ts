import conductor from "./conductor.json";
import conductor2 from "./conductor-2.json";
import conductor3 from "./conductor-3.json";
import conductor4 from "./conductor-4.json";
import flexConductor from "./flex-conductor.json";
import solderPaste from "./solder-paste.json";
import solderPasteT5 from "./solder-paste-t5.json";
import sn63 from "./sn63-solder-paste.json";
import sn63T5 from "./sn63-solder-paste-t5.json";

export const inkTemplates = [
    { label: "CONDUCTOR 4", data: conductor4 },
    { label: "CONDUCTOR 3", data: conductor3 },
    { label: "CONDUCTOR 2", data: conductor2 },
    { label: "CONDUCTOR", data: conductor },
    { label: "FLEX CONDUCTOR", data: flexConductor },
    { label: "SOLDER PASTE T5", data: solderPasteT5 },
    { label: "SOLDER PASTE", data: solderPaste },
    { label: "Sn63 SOLDER PASTE T5", data: sn63T5 },
    { label: "Sn63 SOLDER PASTE", data: sn63 },
];