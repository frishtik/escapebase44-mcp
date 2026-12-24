import { InputError } from "./selection.js";
import { inspect } from "./read.js";

self.onmessage = async event => {
  try {
    self.postMessage({report: await inspect(event.data)});
  } catch (error) {
    self.postMessage({error: error instanceof InputError ? error.message : "Check that you can still open the selected files and try again."});
  }
};
