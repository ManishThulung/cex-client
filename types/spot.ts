export interface ISpot {
  id: string;
  name: string;
  symbol: string;
  image_url: string;
  base_symbol: string;
  quote_symbol: string;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface Asset {
  id: number;
  symbol: string;
  decimals: number;
}

export interface SpotDetail {
  id: string;
  name: string;
  symbol: string;
  image_url: string;
  base_asset: Asset;
  quote_asset: Asset;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}
