import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CajaCorte } from './caja-corte';

describe('CajaCorte', () => {
  let component: CajaCorte;
  let fixture: ComponentFixture<CajaCorte>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CajaCorte],
    }).compileComponents();

    fixture = TestBed.createComponent(CajaCorte);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
