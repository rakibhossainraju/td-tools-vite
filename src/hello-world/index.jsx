import { useBlockProps } from "@wordpress/block-editor";
import { registerBlockType } from "@wordpress/blocks";
import metadata from "./block.json";
import { App } from "./App";

registerBlockType(metadata.name, {
  edit: EditComponent,
});

function EditComponent(props) {
  return (
    <div {...useBlockProps({className: "hello-world alignfull"})}>
      <App />
    </div>
  );
}
