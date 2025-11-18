import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ItemDetailsComponent } from './item-details.component';
import { ItemService } from '../services/item.service';
import { OrderService } from '../services/order.service';
import { of, throwError } from 'rxjs';
import { Item } from '../models/item.model';
import { Order } from '../models/order.model';

describe('ItemDetailsComponent', () => {
  let component: ItemDetailsComponent;
  let fixture: ComponentFixture<ItemDetailsComponent>;
  let itemService: ItemService;
  let orderService: jasmine.SpyObj<OrderService>;

  const mockItem: Item = {
    id: 1,
    name: 'Test Item',
    description: 'Test Description',
    price: 99.99,
    imageUrl: 'test.jpg',
    category: 'Test',
  };

  beforeEach(async () => {
    orderService = jasmine.createSpyObj('OrderService', [
      'createOrder',
      'authorizeOrder',
    ]);

    await TestBed.configureTestingModule({
      declarations: [ItemDetailsComponent],
      imports: [HttpClientTestingModule],
      providers: [
        ItemService,
        { provide: OrderService, useValue: orderService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ItemDetailsComponent);
    component = fixture.componentInstance;
    itemService = TestBed.inject(ItemService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load item on init if itemId is set', () => {
    component.itemId = 1;
    spyOn(itemService, 'getItemById').and.returnValue(of(mockItem));

    fixture.detectChanges();

    expect(component.item).toEqual(mockItem);
    expect(component.loading).toBe(false);
  });

  it('should load item when itemId changes', () => {
    spyOn(itemService, 'getItemById').and.returnValue(of(mockItem));

    component.itemId = 1;
    component.ngOnChanges({ itemId: { currentValue: 1, previousValue: null, firstChange: false, isFirstChange: () => false } });

    expect(component.item).toEqual(mockItem);
    expect(itemService.getItemById).toHaveBeenCalledWith(1);
  });

  it('should handle error when loading item', () => {
    component.itemId = 1;
    spyOn(itemService, 'getItemById').and.returnValue(
      throwError(() => new Error('Error'))
    );
    spyOn(console, 'error');

    fixture.detectChanges();

    expect(component.error).toBeTruthy();
    expect(component.loading).toBe(false);
    expect(console.error).toHaveBeenCalled();
  });

  it('should clear item when itemId is null', () => {
    component.item = mockItem;
    component.itemId = null;

    component.ngOnChanges({ itemId: { currentValue: null, previousValue: 1, firstChange: false, isFirstChange: () => false } });

    expect(component.item).toBeNull();
    expect(component.error).toBeNull();
  });

  it('should create and authorize order on buyNow', () => {
    const mockOrder = buildMockOrder('CREATED');
    const authorizedOrder = { ...mockOrder, status: 'AUTHORIZED' as const };

    component.item = mockItem;

    orderService.createOrder.and.returnValue(of(mockOrder));
    orderService.authorizeOrder.and.returnValue(of(authorizedOrder));

    component.buyNow();

    expect(orderService.createOrder).toHaveBeenCalled();
    expect(orderService.authorizeOrder).toHaveBeenCalledWith(mockOrder.id);
    expect(component.order).toEqual(authorizedOrder);
    expect(component.orderMessage).toContain('authorized');
  });

  it('should handle order creation error', () => {
    component.item = mockItem;
    orderService.createOrder.and.returnValue(
      throwError(() => new Error('Error')),
    );

    component.buyNow();

    expect(component.orderError).toBeTruthy();
    expect(component.isCreatingOrder).toBeFalse();
  });
});

function buildMockOrder(status: Order['status']): Order {
  return {
    id: 'ORDER-123',
    status,
    intent: 'AUTHORIZE',
    purchase_units: [
      {
        reference_id: 'PU-1',
        amount: { currency_code: 'USD', value: '10.00' },
        items: [
          {
            name: 'Test Item',
            quantity: '1',
            unit_amount: { currency_code: 'USD', value: '10.00' },
          },
        ],
      },
    ],
    application_context: {
      return_url: 'http://localhost:4200/return',
      cancel_url: 'http://localhost:4200/cancel',
    },
    create_time: new Date().toISOString(),
    update_time: new Date().toISOString(),
  };
}

