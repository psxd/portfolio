import { promises as fs } from 'node:fs';
import { Buffer } from 'node:buffer';
import { createHash, randomBytes } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_TARGET = '/Users/pradosh/Documents/GitHub/portfolio';
export const DEFAULT_CONTENT_PATH = 'src/data/content.json';

const MAX_PDF_BYTES = 25 * 1024 * 1024;

function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readBody(req, maxBytes = 2 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      const error = new Error('Request body is too large.');
      error.code = 'BODY_TOO_LARGE';
      throw error;
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function pdfNameFromUrl(url) {
  const match = /^\/pdfs\/([A-Za-z0-9._-]+\.pdf)$/.exec(typeof url === 'string' ? url.trim() : '');
  return match ? match[1] : '';
}

/**
 * Dev-only endpoint at /api/publish and /api/pdf. The studio posts the content
 * and uploaded PDFs here and the dev server writes them into the local project
 * and repository folder. The static build on GitHub Pages has no server, so
 * these endpoints exist only with `npm run dev`.
 */
export default function localPublish() {
  return {
    name: 'orbit-local-publish',
    hooks: {
      'astro:config:setup': ({ config, command, updateConfig, injectRoute }) => {
        const publicDir = path.resolve(
          typeof config.publicDir === 'string' ? config.publicDir : fileURLToPath(config.publicDir),
        );
        const projectRoot = path.resolve(
          typeof config.root === 'string' ? config.root : fileURLToPath(config.root),
        );
        const projectContentFile = path.join(projectRoot, DEFAULT_CONTENT_PATH);

        /* The studio is a local tool only. Add its route in dev so it never becomes a page in the production build or on GitHub Pages. */
        if (command === 'dev') {
          injectRoute({ pattern: '/studio', entrypoint: './src/studio/studio.astro' });
        }

        updateConfig({
          vite: {
            plugins: [
              {
                name: 'orbit-local-publish-middleware',
                configureServer(server) {
                  server.middlewares.use(async (req, res, next) => {
                    const url = (req.url || '').split('?')[0];

                    /* ---------- Upload a paper PDF ---------- */
                    if (req.method === 'POST' && url.endsWith('/api/pdf')) {
                      let upload;
                      try {
                        upload = JSON.parse((await readBody(req, 35 * 1024 * 1024)) || '{}');
                      } catch (error) {
                        const tooLarge = error?.code === 'BODY_TOO_LARGE';
                        send(res, tooLarge ? 413 : 400, {
                          error: tooLarge ? 'The PDF is larger than 25 MB.' : 'The request body is not valid JSON.',
                        });
                        return;
                      }

                      const data = typeof upload?.data === 'string' ? upload.data : '';
                      const marker = ';base64,';
                      const at = data.indexOf(marker);
                      if (!data.startsWith('data:application/pdf') || at < 0) {
                        send(res, 400, { error: 'Choose a PDF file.' });
                        return;
                      }

                      let buffer;
                      try {
                        buffer = Buffer.from(data.slice(at + marker.length), 'base64');
                      } catch {
                        send(res, 400, { error: 'The PDF file could not be read.' });
                        return;
                      }

                      if (!buffer.length || buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
                        send(res, 400, { error: 'That file is not a valid PDF.' });
                        return;
                      }
                      if (buffer.length > MAX_PDF_BYTES) {
                        send(res, 400, { error: 'The PDF is larger than 25 MB.' });
                        return;
                      }

                      const paperId = Number.isInteger(upload?.paperId) && upload.paperId > 0 ? upload.paperId : 0;
                      const fileName = `paper-${paperId || 'x'}-${randomBytes(4).toString('hex')}.pdf`;
                      const file = path.join(publicDir, 'pdfs', fileName);

                      try {
                        await fs.mkdir(path.dirname(file), { recursive: true });
                        await fs.writeFile(file, buffer);
                        send(res, 200, { ok: true, url: `/pdfs/${fileName}`, file });
                      } catch (error) {
                        send(res, 500, { error: `Could not save the PDF: ${error?.message || 'unknown error'}.` });
                      }
                      return;
                    }

                    if (req.method !== 'POST' || !url.endsWith('/api/publish')) {
                      next();
                      return;
                    }

                    let body;
                    try {
                      body = JSON.parse((await readBody(req, 2 * 1024 * 1024)) || '{}');
                    } catch (error) {
                      const tooLarge = error?.code === 'BODY_TOO_LARGE';
                      send(res, tooLarge ? 413 : 400, {
                        error: tooLarge ? 'The content file is larger than 2 MB.' : 'The request body is not valid JSON.',
                      });
                      return;
                    }

                    const content = body?.content;
                    if (!content || typeof content !== 'object' || Array.isArray(content)) {
                      send(res, 400, { error: 'There is no content to write.' });
                      return;
                    }

                    const target = (typeof body.target === 'string' && body.target.trim()) || DEFAULT_TARGET;
                    if (!path.isAbsolute(target)) {
                      send(res, 400, { error: 'The repository folder must be a full path, for example /Users/you/Documents/GitHub/portfolio.' });
                      return;
                    }

                    const relative = ((typeof body.path === 'string' && body.path.trim()) || DEFAULT_CONTENT_PATH).replace(/^\/+/, '');
                    const root = path.resolve(target);
                    const file = path.resolve(root, relative);
                    if (!file.startsWith(root + path.sep) || path.extname(file).toLowerCase() !== '.json') {
                      send(res, 400, { error: 'Choose a .json file inside the repository folder.' });
                      return;
                    }

                    try {
                      const json = `${JSON.stringify(content, null, 2)}\n`;
                      await fs.mkdir(path.dirname(file), { recursive: true });
                      await fs.writeFile(file, json, 'utf8');

                      /* Also update the copy that the local dev site reads, so the preview shows the new content right away. */
                      if (path.resolve(file) !== path.resolve(projectContentFile)) {
                        await fs.mkdir(path.dirname(projectContentFile), { recursive: true });
                        await fs.writeFile(projectContentFile, json, 'utf8');
                      }

                      /* Copy the PDFs referenced by papers into the repository's public folder and the local public folder. */
                      const copied = [];
                      const papers = Array.isArray(content.papers) ? content.papers : [];
                      for (const paper of papers) {
                        const name = pdfNameFromUrl(paper?.pdfUrl);
                        if (!name) continue;
                        const from = path.join(publicDir, 'pdfs', name);
                        const to = path.join(root, 'public', 'pdfs', name);
                        try {
                          await fs.mkdir(path.dirname(to), { recursive: true });
                          await fs.copyFile(from, to);
                          copied.push(name);
                        } catch {
                          /* The PDF may have been uploaded elsewhere; keep publishing the content file. */
                        }
                      }

                      send(res, 200, {
                        ok: true,
                        file,
                        localFile: projectContentFile,
                        savedAt: new Date().toISOString(),
                        copied,
                      });
                    } catch (error) {
                      const code = error?.code;
                      const message =
                        code === 'EACCES' || code === 'EPERM'
                          ? `No permission to write to ${file}. Allow this app or terminal to access that folder and try again.`
                          : code === 'ENOENT'
                            ? `The folder ${root} does not exist. Check the repository folder path.`
                            : `Could not write ${file}: ${error?.message || 'unknown error'}.`;
                      send(res, 500, { error: message });
                    }
                  });
                },
              },
            ],
          },
        });
      },
      'astro:build:done': async ({ dir, logger }) => {
      /* Add a CSP hash for every inlined script, so the strict CSP allows our own scripts. */
      const outDir = fileURLToPath(dir);
      const htmlFiles = [];
      const walk = async (folder) => {
        const entries = await fs.readdir(folder, { withFileTypes: true });
        for (const entry of entries) {
          const full = path.join(folder, entry.name);
          if (entry.isDirectory()) await walk(full);
          else if (entry.name.endsWith('.html')) htmlFiles.push(full);
        }
      };
      await walk(outDir);

      for (const file of htmlFiles) {
        let html = await fs.readFile(file, 'utf8');
        const hashes = new Set();
        html.replace(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi, (match, code) => {
          if (code.trim()) hashes.add(createHash('sha256').update(code).digest('base64'));
          return match;
        });
        if (!hashes.size) continue;
        html = html.replace(
          /(<meta\s+http-equiv="Content-Security-Policy"\s+content=")([^"]*)(")/i,
          (match, start, content, end) => {
            const list = content.includes('script-src')
              ? content.replace(
                  /script-src ([^;]*)/,
                  (part) => `${part} ${[...hashes].map((hash) => `'sha256-${hash}'`).join(' ')}`,
                )
              : content;
            return `${start}${list}${end}`;
          },
        );
        await fs.writeFile(file, html, 'utf8');
      }
      logger?.info?.(`CSP hashes added to ${htmlFiles.length} HTML file(s).`);
      },
    },
  };
}
