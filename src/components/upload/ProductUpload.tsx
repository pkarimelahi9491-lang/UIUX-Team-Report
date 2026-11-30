'use client';

import { useState, useCallback } from 'react';
import { useProjectStore } from '@/lib/store/project-store';
import type { Product, ProductImage, ProductFeature, ProductBenefit, ProductSpecification } from '@/types';
import {
  Upload,
  Image as ImageIcon,
  FileText,
  X,
  Plus,
  ArrowRight,
  Package,
  Check,
} from 'lucide-react';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

interface Props {
  onNext: () => void;
}

export function ProductUpload({ onNext }: Props) {
  const { currentProject, addProduct } = useProjectStore();
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [productName, setProductName] = useState('');
  const [productCode, setProductCode] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [productBrand, setProductBrand] = useState('');
  const [productType, setProductType] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [uploadedImages, setUploadedImages] = useState<ProductImage[]>([]);

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img: ProductImage = {
          id: generateId(),
          url: ev.target?.result as string,
          name: file.name,
          type: 'product',
          isPrimary: uploadedImages.length === 0,
        };
        setUploadedImages((prev) => [...prev, img]);
      };
      reader.readAsDataURL(file);
    });
  }, [uploadedImages.length]);

  const handleAddProduct = () => {
    if (!productName.trim()) return;

    const product: Product = {
      id: generateId(),
      name: productName.trim(),
      code: productCode.trim(),
      category: productCategory.trim(),
      productType: productType.trim(),
      brand: productBrand.trim(),
      price: productPrice.trim(),
      targetAudience: targetAudience.trim(),
      description: productDescription.trim(),
      images: uploadedImages,
      features: [],
      benefits: [],
      specifications: [],
      assets: [],
    };

    addProduct(product);
    resetForm();
    setShowNewProduct(false);
  };

  const resetForm = () => {
    setProductName('');
    setProductCode('');
    setProductCategory('');
    setProductBrand('');
    setProductType('');
    setProductPrice('');
    setTargetAudience('');
    setProductDescription('');
    setUploadedImages([]);
  };

  const products = currentProject?.products || [];

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Upload Product Assets</h2>
        <p className="text-[#8888aa]">
          Add your products with images, files, and basic information. You&apos;ll define
          detailed features, benefits, and specifications in the next step.
        </p>
      </div>

      {/* Existing products */}
      {products.length > 0 && (
        <div className="mb-8 space-y-3">
          <h3 className="text-sm font-semibold text-[#8888aa] uppercase tracking-wider mb-3">
            Added Products ({products.length})
          </h3>
          {products.map((product) => (
            <div
              key={product.id}
              className="glass rounded-xl p-4 flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-lg bg-[#4263eb]/20 flex items-center justify-center shrink-0">
                {product.images.length > 0 ? (
                  <img
                    src={product.images[0].url}
                    alt={product.name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                ) : (
                  <Package className="w-6 h-6 text-[#4263eb]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{product.name}</div>
                <div className="text-sm text-[#8888aa] truncate">
                  {product.brand && `${product.brand} • `}
                  {product.category || 'No category'}
                  {product.images.length > 0 && ` • ${product.images.length} images`}
                </div>
              </div>
              <Check className="w-5 h-5 text-[#20c997] shrink-0" />
            </div>
          ))}
        </div>
      )}

      {/* Add product form */}
      {!showNewProduct ? (
        <button
          onClick={() => setShowNewProduct(true)}
          className="w-full glass rounded-xl p-8 flex items-center justify-center gap-3 text-[#8888aa] hover:text-white hover:border-[rgba(66,99,235,0.3)] transition-all border border-dashed border-[rgba(255,255,255,0.1)]"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">Add Product</span>
        </button>
      ) : (
        <div className="glass rounded-xl p-6 space-y-5">
          <h3 className="font-semibold text-lg">New Product</h3>

          {/* Image upload area */}
          <div className="border-2 border-dashed border-[rgba(255,255,255,0.1)] rounded-xl p-6 text-center hover:border-[rgba(66,99,235,0.3)] transition-colors">
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
              id="image-upload"
            />
            <label htmlFor="image-upload" className="cursor-pointer">
              <ImageIcon className="w-10 h-10 text-[#8888aa] mx-auto mb-3" />
              <p className="text-sm text-[#8888aa] mb-1">
                Drop product images here or click to upload
              </p>
              <p className="text-xs text-[#555]">
                Supports: JPG, PNG, WebP, SVG
              </p>
            </label>
          </div>

          {/* Uploaded image previews */}
          {uploadedImages.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {uploadedImages.map((img) => (
                <div key={img.id} className="relative group">
                  <img
                    src={img.url}
                    alt={img.name}
                    className="w-20 h-20 rounded-lg object-cover border border-[rgba(255,255,255,0.1)]"
                  />
                  {img.isPrimary && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#4263eb] rounded-full flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-white" />
                    </span>
                  )}
                  <button
                    onClick={() =>
                      setUploadedImages((prev) =>
                        prev.filter((i) => i.id !== img.id)
                      )
                    }
                    className="absolute -top-1 -left-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3 text-white" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Product info fields */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm text-[#8888aa] mb-1.5">
                Product Name *
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g., SNOVA Washing Machine X200"
                className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#4263eb] transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-[#8888aa] mb-1.5">
                Product Code
              </label>
              <input
                type="text"
                value={productCode}
                onChange={(e) => setProductCode(e.target.value)}
                placeholder="e.g., SN-X200-WM"
                className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#4263eb] transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-[#8888aa] mb-1.5">
                Brand
              </label>
              <input
                type="text"
                value={productBrand}
                onChange={(e) => setProductBrand(e.target.value)}
                placeholder="e.g., SNOVA"
                className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#4263eb] transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-[#8888aa] mb-1.5">
                Category
              </label>
              <input
                type="text"
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
                placeholder="e.g., Home Appliances"
                className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#4263eb] transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-[#8888aa] mb-1.5">
                Product Type
              </label>
              <input
                type="text"
                value={productType}
                onChange={(e) => setProductType(e.target.value)}
                placeholder="e.g., Front Load Washing Machine"
                className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#4263eb] transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-[#8888aa] mb-1.5">
                Price
              </label>
              <input
                type="text"
                value={productPrice}
                onChange={(e) => setProductPrice(e.target.value)}
                placeholder="e.g., $899"
                className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#4263eb] transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-[#8888aa] mb-1.5">
                Target Audience
              </label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="e.g., Modern families"
                className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#4263eb] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-[#8888aa] mb-1.5">
              Product Description
            </label>
            <textarea
              value={productDescription}
              onChange={(e) => setProductDescription(e.target.value)}
              placeholder="Brief description of the product..."
              rows={3}
              className="w-full px-4 py-2.5 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] rounded-lg text-white focus:outline-none focus:border-[#4263eb] transition-colors resize-none"
            />
          </div>

          {/* File upload area */}
          <div className="border border-dashed border-[rgba(255,255,255,0.1)] rounded-xl p-4 text-center">
            <input
              type="file"
              accept=".pdf,.docx,.xlsx,.csv"
              multiple
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <FileText className="w-8 h-8 text-[#8888aa] mx-auto mb-2" />
              <p className="text-xs text-[#8888aa]">
                Upload product specs, brochures, Excel data (PDF, DOCX, XLSX, CSV)
              </p>
            </label>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <button
              onClick={() => {
                setShowNewProduct(false);
                resetForm();
              }}
              className="px-4 py-2 text-sm text-[#8888aa] hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddProduct}
              disabled={!productName.trim()}
              className="px-6 py-2.5 bg-[#4263eb] rounded-lg text-white text-sm font-medium hover:bg-[#3b5bdb] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Product
            </button>
          </div>
        </div>
      )}

      {/* Next step button */}
      {products.length > 0 && (
        <div className="mt-8 flex justify-end">
          <button
            onClick={onNext}
            className="flex items-center gap-2 px-6 py-3 bg-[#4263eb] rounded-xl text-white font-medium hover:bg-[#3b5bdb] transition-colors"
          >
            Continue to Product Brief
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
