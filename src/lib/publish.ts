import type { Content } from './types';
import type { PublishSettings } from './persist';

export interface PublishResult {
  file: string;
  localFile?: string;
  savedAt: string;
}

export class PublishError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'PublishError';
    this.status = status;
  }
}

const ENDPOINT = `${(import.meta.env.BASE_URL || '/').replace(/\/$/, '')}/api/publish`;

/**
 * Write content.json into the local repository folder through the dev server.
 * Only works while the site runs with `npm run dev`.
 */
export async function publishContent(
  content: Content,
  settings: PublishSettings,
  onProgress?: (message: string) => void,
): Promise<PublishResult> {
  const target = settings.target.trim();
  const path = settings.path.trim().replace(/^\/+/, '') || 'src/data/content.json';
  if (!target) throw new PublishError('Add the local repository folder.');

  onProgress?.('Writing the content file…');

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, target, path }),
      cache: 'no-store',
    });
  } catch {
    throw new PublishError('Could not reach the local publish service. Run the site with "npm run dev" and try again.');
  }

  const data = (await response.json().catch(() => null)) as
    | { ok?: boolean; file?: string; localFile?: string; savedAt?: string; error?: string }
    | null;

  if (!response.ok || !data?.ok) {
    throw new PublishError(
      data?.error ||
        (response.status === 404
          ? 'Saving to a folder only works when the site runs locally with "npm run dev".'
          : `Could not write the content file (HTTP ${response.status}).`),
      response.status,
    );
  }

  return { file: data.file || '', localFile: data.localFile, savedAt: data.savedAt || new Date().toISOString() };
}

export interface PdfUploadResult {
  url: string;
  file: string;
}

const PDF_ENDPOINT = `${(import.meta.env.BASE_URL || '/').replace(/\/$/, '')}/api/pdf`;

/** Read a File as a data URL. */
function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new PublishError('Could not read that file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Upload a paper PDF through the dev server. The file is saved in public/pdfs
 * and gets its own link (for example /pdfs/paper-1-ab12cd34.pdf).
 */
export async function uploadPaperPdf(paperId: number, file: File): Promise<PdfUploadResult> {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    throw new PublishError('Choose a PDF file.');
  }
  const data = await readAsDataUrl(file);

  let response: Response;
  try {
    response = await fetch(PDF_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paperId, name: file.name, data }),
      cache: 'no-store',
    });
  } catch {
    throw new PublishError('Could not reach the local upload service. Run the site with "npm run dev" and try again.');
  }

  const payload = (await response.json().catch(() => null)) as
    | { ok?: boolean; url?: string; file?: string; error?: string }
    | null;

  if (!response.ok || !payload?.ok || !payload.url) {
    throw new PublishError(
      payload?.error ||
        (response.status === 404
          ? 'Uploading a PDF only works when the site runs locally with "npm run dev".'
          : `Could not upload the PDF (HTTP ${response.status}).`),
      response.status,
    );
  }

  return { url: payload.url, file: payload.file || '' };
}
