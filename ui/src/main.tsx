import { clientPlugin, onlyInHome } from "@psibase/common-lib";
import { start } from "./status";
import "./style.css";

if (!onlyInHome()) {
    const root = document.getElementById("root")!;
    start(root, () => clientPlugin());
}
