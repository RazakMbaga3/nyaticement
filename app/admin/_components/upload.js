'use client';

const MAX_SIDE = 2000;
const MAX_BYTES_BEFORE_RESIZE = 1024 * 1024;
const UPLOAD_LIMIT = 4 * 1024 * 1024;

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This image could not be opened.')); };
    img.src = url;
  });
}

/**
 * Shrinks big photos in the browser before upload: anything over 2000px on
 * its long side or over 1 MB becomes a 2000px WebP. Keeps the repository
 * (and the website) light. GIFs and non-images are left alone.
 */
export async function prepareImage(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  const { img, url } = await loadImage(file);
  try {
    const long = Math.max(img.naturalWidth, img.naturalHeight);
    if (long <= MAX_SIDE && file.size <= MAX_BYTES_BEFORE_RESIZE) return file;
    const scale = Math.min(1, MAX_SIDE / long);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.82));
    if (!blob || blob.type !== 'image/webp') return file; // browser without WebP encoding
    const name = file.name.replace(/\.[^.]+$/, '') + '.webp';
    return new File([blob], name, { type: 'image/webp' });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Uploads a file and resolves to its website path, e.g. /uploads/news/2026/photo-a1b2c3.webp */
export function uploadFile(file, collection, onProgress) {
  return new Promise((resolve, reject) => {
    if (file.size > UPLOAD_LIMIT) {
      reject(new Error(`"${file.name}" is ${(file.size / 1048576).toFixed(1)} MB. Files must be 4 MB or smaller.`));
      return;
    }
    const form = new FormData();
    form.append('file', file);
    form.append('collection', collection);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/upload');
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch {}
      if (xhr.status === 401) {
        window.location.href = `/admin/login?next=${encodeURIComponent(window.location.pathname)}`;
        return;
      }
      if (xhr.status >= 200 && xhr.status < 300 && data.path) resolve(data.path);
      else if (xhr.status === 413) reject(new Error('The file is too large. Files must be 4 MB or smaller.'));
      else reject(new Error(data.error || `Upload failed (error ${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error('Upload failed. Check your internet connection.'));
    xhr.send(form);
  });
}
