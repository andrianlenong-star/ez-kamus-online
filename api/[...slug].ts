import {
  createVercelExpressHandler,
  normalizeVercelRequestUrl,
  type VercelBridgeRequest,
  type VercelBridgeResponse,
} from '../server/vercelBridge.js';

export type VercelCatchAllRequest = VercelBridgeRequest;
export type VercelCatchAllResponse = VercelBridgeResponse;

export function normalizeVercelCatchAllUrl(req: VercelCatchAllRequest): string {
  return normalizeVercelRequestUrl(req);
}

export default createVercelExpressHandler();
