import { useState } from 'react';
import { productsService } from '../../services/products.service.js';

export function ImageUploader({ images = [], onChange, onUploadingChange }) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function upload() {
    if (!files.length || uploading) return;
    setUploading(true);
    onUploadingChange?.(true);
    setError('');
    try {
      const result = await productsService.uploadImages(files);
      onChange([...images, ...result.images]);
      setFiles([]);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  }

  return <section className="image-uploader" aria-label="Product image uploads">
    <label>Product images (JPEG, PNG, or WebP; up to 5 MB each)
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading || images.length >= 5} onChange={event => {
        const selected = Array.from(event.target.files || []);
        setFiles(selected.slice(0, Math.max(0, 5 - images.length)));
        setError(selected.length + images.length > 5 ? 'A product can have up to 5 images.' : '');
        event.target.value = '';
      }}/>
    </label>
    {files.length > 0 && <button type="button" className="button secondary" disabled={uploading} onClick={upload}>{uploading ? 'Uploading…' : `Upload ${files.length} image${files.length === 1 ? '' : 's'}`}</button>}
    {error && <p className="notice" role="alert">{error}</p>}
    {images.length > 0 && <ul className="uploaded-images">{images.map((url, index) => <li key={`${url}-${index}`}><img src={url} alt={`Product upload ${index + 1}`} /><button type="button" className="text-button danger" onClick={() => onChange(images.filter((_, i) => i !== index))}>Remove</button></li>)}</ul>}
  </section>;
}