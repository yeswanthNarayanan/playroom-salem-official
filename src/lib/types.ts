export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  is_available: boolean; // matches Supabase column
}

export interface OrderItem {
  id: string; // matches MenuItem.id
  name: string;
  price: number;
  quantity: number;
  sentQuantity?: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  total: number;
  timestamp: string; // ISO string matching created_at
  order_type?: string;
  payment_method?: string;
}

export interface HeldOrder {
  id: string;
  items: OrderItem[];
  orderType: 'takeaway' | 'delivery';
  paymentMethod: 'cash' | 'split' | 'upi';
  heldAt: string; // ISO timestamp
}

// Kitchen ticket as stored in Supabase
export interface KitchenTicket {
  id: string;            // tableKey or order UUID
  items: OrderItem[];
  status: 'pending' | 'prepared';
  prepared_items: Record<string, number>;
  updated_at: string;    // ISO timestamp
}


