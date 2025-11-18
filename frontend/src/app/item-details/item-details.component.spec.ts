import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ItemDetailsComponent } from './item-details.component';
import { ItemService } from '../services/item.service';
import { of, throwError } from 'rxjs';
import { Item } from '../models/item.model';
import { OrderService } from '../services/order.service';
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

  const baseOrder: Order = {
    id: 'ORDER-123',
    status: 'CREATED',
    purchase_units: [],
    application_context: {
      return_url: 'https://example.com/return',
      cancel_url: 'https://example.com/cancel',
    },
    create_time: new Date().toISOString(),
    update_time: new Date().toISOString(),
  };

  beforeEach(async () => {
    orderService = jasmine.createSpyObj<OrderService>('OrderService', [
      'createOrderForItem',
      'updateOrder',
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

  it('should process order flow on buyNow', () => {
    const updatedOrder: Order = { ...baseOrder };
    const authorizedOrder: Order = {
      ...baseOrder,
      status: 'AUTHORIZED',
      authorization_id: 'AUTH-1',
    };

    component.item = mockItem;
    orderService.createOrderForItem.and.returnValue(of(baseOrder));
    orderService.updateOrder.and.returnValue(of(updatedOrder));
    orderService.authorizeOrder.and.returnValue(of(authorizedOrder));

    component.buyNow();

    expect(orderService.createOrderForItem).toHaveBeenCalledWith(
      mockItem,
      jasmine.any(Object),
    );
    expect(orderService.updateOrder).toHaveBeenCalledWith(
      baseOrder.id,
      jasmine.objectContaining({ shipping: jasmine.any(Object) }),
    );
    expect(orderService.authorizeOrder).toHaveBeenCalledWith(baseOrder.id);
    expect(component.orderStatus).toContain('authorized');
    expect(component.orderProcessing).toBeFalse();
  });

  it('should handle errors during order flow', () => {
    component.item = mockItem;
    orderService.createOrderForItem.and.returnValue(
      throwError(() => new Error('Order failure')),
    );

    component.buyNow();

    expect(component.orderError).toBeTruthy();
    expect(component.orderProcessing).toBeFalse();
  });
});

