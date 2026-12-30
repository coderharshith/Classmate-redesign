export interface Product {
  id: string
  slug: string
  name: string
  brand: 'Classmate'
  category: 'School' | 'Creative' | 'Practical' | 'Pulse' | 'Writing' | 'Art' | 'Stationery'
  collection: string
  description: string
  sku: string | null
  coverTheme: string
  spineColour: string
  pageCount: number | null
  widthMm: number | null
  heightMm: number | null
  thicknessMm: number | null
  paperGsm: number | null
  rulingType: string | null
  bindingType: string | null
  subjectCount: number | null
  coverType: string | null
  coverMaterial: string | null
  coverFinish: string | null
  mrpInr: number | null
  sellingPriceInr: number | null
  availability: string | null
  family: 'softcover' | 'spiral' | 'drawing' | 'practical' | 'hardcover' | null
  frontCoverImage: string
  thumbnailImage: string
  backCoverImage: string | null
  interiorImage: string | null
  sideProfileImage: string | null
  lifestyleImage: string | null
  modelUrl: string | null
  lowDetailModelUrl: string | null
  source: string
  officialProductUrl: string | null
  verificationStatus: string
  lastVerifiedDate: string
  isConcept: boolean
  isOrderingAvailable: boolean
}
