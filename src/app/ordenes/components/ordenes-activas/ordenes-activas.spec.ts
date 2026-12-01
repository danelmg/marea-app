import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrdenesActivas } from './ordenes-activas';

describe('OrdenesActivas', () => {
  let component: OrdenesActivas;
  let fixture: ComponentFixture<OrdenesActivas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrdenesActivas],
    }).compileComponents();

    fixture = TestBed.createComponent(OrdenesActivas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
