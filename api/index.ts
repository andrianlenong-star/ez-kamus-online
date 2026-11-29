import {
  createVercelExpressHandler,
  type VercelBridgeRequest,
  type VercelBridgeResponse,
} from '../server/vercelBridge.js';

const handler = createVercelExpressHandler();

export type { VercelBridgeRequest, VercelBridgeResponse };
export default handler;
