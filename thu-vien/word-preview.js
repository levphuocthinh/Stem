import mammoth from 'mammoth/mammoth.browser.js';
import DOMPurify from 'dompurify';

export async function readWord(url, signal) {
  const response = await fetch(url, {signal});
  if (!response.ok) throw new Error('Không tải được tài liệu Word');
  const arrayBuffer = await response.arrayBuffer();
  const {value} = await mammoth.convertToHtml({arrayBuffer}, {externalFileAccess: false});
  return DOMPurify.sanitize(value, {
    RETURN_DOM_FRAGMENT: true,
    FORBID_TAGS: ['audio', 'form', 'iframe', 'object', 'video'],
  });
}
