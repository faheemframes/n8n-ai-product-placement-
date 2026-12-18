import type { PlacementRequest, ValidationError } from '../types';

export function isValidHttpUrl(value: string): boolean {
  if (!value.trim()) return false;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validatePlacementRequest(req: PlacementRequest): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!isValidHttpUrl(req.product_image_url)) {
    errors.push({
      field: 'product_image_url',
      message: 'Enter a valid http:// or https:// product image URL.',
    });
  }

  if (!isValidHttpUrl(req.scene_image_url)) {
    errors.push({
      field: 'scene_image_url',
      message: 'Enter a valid http:// or https:// scene image URL.',
    });
  }

  if (req.product_description.trim().length < 10) {
    errors.push({
      field: 'product_description',
      message: 'Describe the product in at least 10 characters (wrapper, colors, branding).',
    });
  }

  const brand = req.brand_name.trim();
  if (brand.length < 2 || brand.length > 60) {
    errors.push({
      field: 'brand_name',
      message: 'Brand name must be between 2 and 60 characters.',
    });
  }

  return errors;
}
