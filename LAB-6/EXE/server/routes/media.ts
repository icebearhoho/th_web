import { Router, type Response } from 'express';
import { createPresignedUploadUrl, signRequestSchema } from '../lib/signer.ts';
import type { AuthenticatedRequest } from '../middleware/verifyFirebaseToken.ts';

export interface MediaRouterOptions {
  signingSecret: string;
  uploadBaseUrl?: string;
  cdnBaseUrl?: string;
  enableLocalStoragePut?: boolean;
}

export function createMediaRouter(options: MediaRouterOptions): Router {
  const router = Router();

  // Express 5 native async error handling: zero try/catch boilerplate required.
  router.post('/sign', async (req: AuthenticatedRequest, res: Response) => {
    const parsed = signRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid presign media request.',
      });
      return;
    }

    const authorUid = req.user?.uid;
    if (!authorUid) {
      res.status(401).json({ error: 'Authenticated user context missing.' });
      return;
    }

    const hostOrigin = `${req.protocol}://${req.get('host')}`;
    const uploadBaseUrl =
      options.enableLocalStoragePut && !options.uploadBaseUrl
        ? `${hostOrigin}/api/v2/storage/put`
        : (options.uploadBaseUrl ?? 'https://r2.justice-himass-tanvuu.dev/upload');
    const cdnBaseUrl =
      options.enableLocalStoragePut && !options.cdnBaseUrl
        ? `${hostOrigin}/api/v2/storage/cdn`
        : (options.cdnBaseUrl ?? 'https://cdn.justice-himass-tanvuu.dev');

    const signed = createPresignedUploadUrl(
      {
        authorUid,
        fileName: parsed.data.fileName,
        contentType: parsed.data.contentType,
        byteSize: parsed.data.byteSize,
        expiresIn: parsed.data.expiresIn,
      },
      {
        secret: options.signingSecret,
        uploadBaseUrl,
        cdnBaseUrl,
      },
    );

    res.status(200).json(signed);
  });

  return router;
}
