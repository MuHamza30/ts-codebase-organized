import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrderWorkbenchComponent } from './order-workbench.component';
import { FormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ItemService } from '../services/item.service';
import { OrderService } from '../services/order.service';
import { of } from 'rxjs';
import { Item } from '../models/item.model';
import { Order } from '../models/order.model';

describe('OrderWorkbenchComponent', () => {
  let component: OrderWorkbenchComponent;
  let fixture: ComponentFixture<OrderWorkbenchComponent>;
  let itemService: jasmine.SpyObj<ItemService>;
  let orderService: jasmine.SpyObj<OrderService>;

  const mockItem: Item = {
    id: 1,
    name: 'Laptop',
    description: 'High-end laptop',
    price: 1999.99,
    imageUrl: 'image1.jpg',
    category: 'Tech',
  };

  const mockOrder: Order = {
    id: 'ORDER-1',
    status: 'CREATED',
    purchase_units: [
      {
        reference_id: 'PU-1',
        amount: { currency_code: 'USD', value: '1999.99' },
        items: [
          {
            name: 'Laptop',
            quantity: '1',
            unit_amount: { currency_code: 'USD', value: '1999.99' },
          },
        ],
      },
    ],
    application_context: {
      return_url: 'https://example.com/return',
      cancel_url: 'https://example.com/cancel',
    },
    create_time: new Date().toISOString(),
    update_time: new Date().toISOString(),
  };

  beforeEach(async () => {
    itemService = jasmine.createSpyObj('ItemService', ['getItems']);
    orderService = jasmine.createSpyObj('OrderService', [
      'createOrder',
      'updateOrder',
      'authorizeOrder',
    ]);

    itemService.getItems.and.returnValue(of([mockItem]));

    await TestBed.configureTestingModule({
      declarations: [OrderWorkbenchComponent],
      imports: [FormsModule, HttpClientTestingModule],
      providers: [
        { provide: ItemService, useValue: itemService },
        { provide: OrderService, useValue: orderService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderWorkbenchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('creates an order when inputs are valid', () => {
    component.form.itemId = mockItem.id;
    component.form.quantity = 1;
    orderService.createOrder.and.returnValue(of(mockOrder));

    component.createOrder();

    expect(orderService.createOrder).toHaveBeenCalled();
    expect(component.order).toEqual(mockOrder);
  });

  it('does not allow updates when no order exists', () => {
    expect(component.canMutateOrder).toBeFalse();
  });
});

