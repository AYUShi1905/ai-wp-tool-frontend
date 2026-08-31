/**
 * Helper utility for handling image attachments from file pickers,
 * clipboard paste events, and drag-and-drop actions.
 */

const MAX_IMAGE_SIZE_BYTES = 15 * 1024 * 1024; // 15MB limit
const ALLOWED_IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif'
];

/**
 * Format raw byte size into human-readable string.
 * @param {number} bytes
 * @returns {string}
 */
export const formatFileSize = (bytes) => {
  if (!bytes || isNaN(bytes)) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/**
 * Extract image File object from ClipboardEvent or DragEvent DataTransfer.
 * @param {DataTransfer} dataTransfer
 * @returns {File|null}
 */
export const extractImageFromDataTransfer = (dataTransfer) => {
  if (!dataTransfer) return null;

  // 1. Check dataTransfer.items first (standard clipboard & modern DnD)
  if (dataTransfer.items && dataTransfer.items.length > 0) {
    for (let i = 0; i < dataTransfer.items.length; i++) {
      const item = dataTransfer.items[i];
      if (item.kind === 'file' && item.type && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) return file;
      }
    }
  }

  // 2. Fallback to dataTransfer.files
  if (dataTransfer.files && dataTransfer.files.length > 0) {
    for (let i = 0; i < dataTransfer.files.length; i++) {
      const file = dataTransfer.files[i];
      if (file && file.type && file.type.startsWith('image/')) {
        return file;
      }
    }
  }

  return null;
};

/**
 * Validates whether the given file is an allowed image format and under size limit.
 * @param {File} file
 * @returns {{ valid: boolean, error?: string }}
 */
export const validateImageFile = (file) => {
  if (!file) {
    return { valid: false, error: 'No image file found.' };
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type) && !file.type.startsWith('image/')) {
    return {
      valid: false,
      error: 'Unsupported image format. Please use PNG, JPEG, WEBP, or GIF.'
    };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Image size exceeds the limit of ${formatFileSize(MAX_IMAGE_SIZE_BYTES)}.`
    };
  }

  return { valid: true };
};

/**
 * Creates a standardized attachment object from a File.
 * @param {File} file
 * @param {string} [prefix='file']
 * @returns {Object}
 */
export const createAttachmentFromFile = (file, prefix = 'file') => {
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 6);
  
  // Format meaningful filename if clipboard/screenshot has generic or missing name
  let fileName = file.name;
  if (!fileName || fileName === 'image.png' || fileName === 'blob') {
    const ext = (file.type && file.type.split('/')[1]) || 'png';
    const now = new Date();
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
    fileName = `clipboard_${dateStr}.${ext}`;
  }

  return {
    id: `att_${prefix}_${timestamp}_${randomSuffix}`,
    type: 'file',
    name: fileName,
    size: formatFileSize(file.size),
    file: file,
    previewUrl: URL.createObjectURL(file)
  };
};

/**
 * Safely revoke created blob URL to free memory.
 * @param {Object} attachment
 */
export const revokeAttachmentPreview = (attachment) => {
  if (attachment?.previewUrl && typeof attachment.previewUrl === 'string' && attachment.previewUrl.startsWith('blob:')) {
    try {
      URL.revokeObjectURL(attachment.previewUrl);
    } catch (e) {}
  }
};

