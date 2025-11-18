import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ApplicationContextDto,
  CreateOrderDto,
  PurchaseUnitDto,
  UpdateOrderDto,
} from './dto/order.dto';
import {
  Order,
  buildOrder,
  generateAuthorizationId,
  generateOrderId,
} from './interfaces/order.interface';

@Injectable()
export class OrdersService {
  private readonly orders = new Map<string, Order>();

  create(payload: CreateOrderDto): Order {
    this.ensureCreatePayload(payload);

    const id = generateOrderId();
    const order = buildOrder(id, payload);

    this.orders.set(id, order);
    return order;
  }

  findAll(): Order[] {
    return Array.from(this.orders.values());
  }

  findOne(id: string): Order {
    const order = this.orders.get(id);

    if (!order) {
      throw new NotFoundException(`Order ${id} was not found`);
    }

    return order;
  }

  update(id: string, payload: UpdateOrderDto): Order {
    const order = this.findOne(id);

    this.ensureUpdatableStatus(order.status);

    if (payload.status) {
      this.ensureUpdatableStatus(payload.status);
      order.status = payload.status;
    }

    if (payload.purchase_units) {
      this.ensurePurchaseUnits(payload.purchase_units);
      order.purchase_units = payload.purchase_units;
    }

    if (payload.shipping) {
      if (!order.purchase_units.length) {
        throw new BadRequestException(
          'An order must contain purchase_units before adding shipping',
        );
      }

      order.purchase_units = order.purchase_units.map((unit, index) =>
        index === 0 ? { ...unit, shipping: payload.shipping } : unit,
      );
    }

    if (payload.application_context) {
      order.application_context = {
        ...order.application_context,
        ...payload.application_context,
      } as ApplicationContextDto;
    }

    order.update_time = new Date().toISOString();
    return order;
  }

  authorize(id: string): Order {
    const order = this.findOne(id);

    if (order.status === 'AUTHORIZED') {
      return order;
    }

    const canAuthorize =
      order.status === 'APPROVED' ||
      (order.status === 'CREATED' && !!order.payment_source);

    if (!canAuthorize) {
      throw new BadRequestException(
        'Order must be approved by the buyer or include a valid payment source before authorization',
      );
    }

    order.status = 'AUTHORIZED';
    order.authorization_id = generateAuthorizationId();
    order.authorization_time = new Date().toISOString();
    order.update_time = order.authorization_time;

    return order;
  }

  private ensureCreatePayload(payload: CreateOrderDto) {
    this.ensurePurchaseUnits(payload.purchase_units);

    if (
      !payload.application_context?.return_url ||
      !payload.application_context?.cancel_url
    ) {
      throw new BadRequestException(
        'Both return_url and cancel_url are required in application_context',
      );
    }
  }

  private ensurePurchaseUnits(purchaseUnits?: PurchaseUnitDto[]) {
    if (!purchaseUnits?.length) {
      throw new BadRequestException('purchase_units are required');
    }
  }

  private ensureUpdatableStatus(status: Order['status']) {
    if (!['CREATED', 'APPROVED'].includes(status)) {
      throw new BadRequestException(
        `Order in status ${status} cannot be updated`,
      );
    }
  }
}


