import {
  handleDictionaryApiRequest,
  type VercelLikeRequest,
  type VercelLikeResponse,
} from '../../server/dictionary/vercelHandler.js';

export default async function handler(
  req: VercelLikeRequest,
  res: VercelLikeResponse
): Promise<void> {
  await handleDictionaryApiRequest(req, res);
}
