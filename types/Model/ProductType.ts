type ProductType = {
  id: number;
  name: string;
  description: string;
  code: string;
  thumbnail: string;
  price: string;
  modifier_groups: ModifierGroup[];
};

export type ModifierGroup = {
  id: number;
  code: string;
  title: string;
  min_selection: number;
  max_selection: number;
  sequence_number: number;
  status: "A" | "U";
  modifiers: Modifier[];
};

export type Modifier = {
  id: number;
  code: string;
  title: string;
  price_adjustment: string;
  min_selection: number;
  max_selection: number;
  sequence_number: number;
  status: "A" | "U";
  thumbnail: string;
  sub_modifier_groups: any[];
};

export default ProductType;
