export class CreateMercadoPagoDigybotDto {
  order: {
    id: number;
    total: number;
    contactId: number;
    contact: {
      name: string;
      email: string;
      phone: string;
    };
  };
  products: Array<{
    id: number;
    productId: number;
    quantity: number;
    price: string;
    currency: string;
    billingType: 'puntual' | 'recurrente';
    interval?: 'day' | 'week' | 'month' | 'year';
    product: {
      name: string;
      description: string;
    };
  }>;
}
