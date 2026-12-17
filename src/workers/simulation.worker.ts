import { execute, type RequestMessage } from "./protocol";
self.onmessage = ({ data }: MessageEvent<RequestMessage>) =>
  execute(data, (message) => self.postMessage(message));
