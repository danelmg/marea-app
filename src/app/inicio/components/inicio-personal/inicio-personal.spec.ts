import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InicioPersonal } from './inicio-personal';

describe('InicioPersonal', () => {
  let component: InicioPersonal;
  let fixture: ComponentFixture<InicioPersonal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InicioPersonal],
    }).compileComponents();

    fixture = TestBed.createComponent(InicioPersonal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
