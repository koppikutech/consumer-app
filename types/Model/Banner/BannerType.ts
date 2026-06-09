type BannerType = {
  id: number;
  name: string;
  content: string;
  slug: string;
  banner_image: string;
  file: string;
  is_active: number;
  created_at: Date;
  updated_at: Date;
  deleted_at: null;
  is_new: string;
  footer_note: string;
  product_id: string;
  order_number: number;
  product: Product;
};

export type Product = {
  id: number;
  zeoniq_item_id: string;
  code: string;
  name: string;
  description: string;
  status: Status;
  created_at: Date;
  updated_at: Date;
  deleted_at: null;
  prices: any[];
  uoms: any[];
  images: Image[];
  menu_items: MenuItem[];
};

export type Image = {
  id: number;
  product_item_id: number;
  image_url: string;
  created_at: Date;
  updated_at: Date;
  deleted_at: null;
};

export type MenuItem = {
  id: number;
  menu_set_id: number;
  product_item_id: number;
  status: Status;
  base_price: number;
  thumbnail: string;
  sequence_number: number;
  created_at: Date;
  updated_at: Date;
  deleted_at: null;
};

export enum Status {
  A = "A",
  U = "U",
}

export default BannerType;
